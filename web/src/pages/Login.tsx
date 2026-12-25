import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../store/auth";

const input = "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-flame";

export default function Login() {
  const { user, login, logout } = useAuth();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/menu";
  const [signup, setSignup] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", code: "" });
  const bind = (k: keyof typeof f) => ({ className: input, required: true, value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const profile = { name: f.name, email: f.email, address: f.address };
      if (!sent) {
        await api.sendOtp(f.phone);
        setSent(true);
      } else {
        const r = await api.verifyOtp({ phone: f.phone, code: f.code, profile: signup ? profile : undefined });
        login(r.token, r.user);
        nav(from);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
    setBusy(false);
  };

  if (user) return (
    <div className="mx-auto min-h-screen max-w-md px-6 pt-32">
      <h1 className="font-display text-4xl font-extrabold">Hi, {user.name}</h1>
      <p className="mt-4 text-cream/60">{user.phone} · {user.email}<br />{user.address}</p>
      <button onClick={logout} className="mt-6 rounded-full bg-flame px-6 py-3 font-semibold">Log out</button>
    </div>
  );

  return (
    <div className="mx-auto min-h-screen max-w-md px-6 pb-24 pt-32">
      <h1 className="font-display text-4xl font-extrabold">{signup ? "Sign up" : "Log in"}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {signup && <><input {...bind("name")} placeholder="Full name" minLength={2} /><input {...bind("email")} type="email" placeholder="Email" /><textarea {...bind("address")} placeholder="Address" minLength={8} /></>}
        <input {...bind("phone")} placeholder="Mobile (10 digits)" pattern="[6-9][0-9]{9}" maxLength={10} disabled={sent} />
        {sent && <input {...bind("code")} placeholder="6-digit OTP" inputMode="numeric" maxLength={6} />}
        {error && <p className="text-sm text-chili">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-flame py-4 font-semibold disabled:opacity-40">{sent ? "Verify OTP" : "Send OTP"}</button>
      </form>
      <button onClick={() => { setSignup(!signup); setSent(false); setError(""); }} className="mt-4 text-sm text-flame">{signup ? "Have an account? Log in" : "New here? Sign up"}</button>
      {sent && <button onClick={() => { setSent(false); setError(""); }} className="ml-4 text-sm text-cream/60">Change number / resend</button>}
    </div>
  );
}

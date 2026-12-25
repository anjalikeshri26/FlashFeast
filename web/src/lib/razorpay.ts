const SRC = "https://checkout.razorpay.com/v1/checkout.js";

export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = SRC;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function openRazorpay(opts: {
  keyId: string;
  amount: number;
  orderId: string;
  name: string;
  phone: string;
  onSuccess: (r: RazorpaySuccess) => void;
  onDismiss: () => void;
}) {
  const ok = await loadRazorpay();
  if (!ok || !window.Razorpay) throw new Error("Could not load Razorpay");
  const rzp = new window.Razorpay({
    key: opts.keyId,
    amount: opts.amount,
    currency: "INR",
    order_id: opts.orderId,
    name: "FlashFeast",
    description: "Your customised feast",
    prefill: { name: opts.name, contact: opts.phone },
    theme: { color: "#ff5a1f" },
    handler: opts.onSuccess,
    modal: { ondismiss: opts.onDismiss },
  });
  rzp.open();
}

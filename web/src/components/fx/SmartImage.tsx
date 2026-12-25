import { useState } from "react";
import { FALLBACK_IMG } from "../../lib/images";

/** Lazy image with blur-up fade and a graceful fallback */
export default function SmartImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState(false);
  return (
    <img
      src={err ? FALLBACK_IMG : src}
      alt={alt}
      loading="lazy"
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={() => setErr(true)}
      className={`${className} transition-[opacity,filter,transform] duration-700 ${loaded ? "opacity-100 blur-0" : "opacity-0 blur-md"}`}
    />
  );
}

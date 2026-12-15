"use client";

import { useRef, type ReactNode, type AnchorHTMLAttributes } from "react";
import Link from "next/link";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  strength?: number;
  cta?: string;
};

/** Magnetic CTA: drifts toward the cursor, springs back on leave. */
export function Magnetic({ href, children, strength = 0.28, className = "", cta, ...rest }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const reset = () => {
    if (ref.current) {
      ref.current.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)";
      ref.current.style.transform = "";
      setTimeout(() => ref.current && (ref.current.style.transition = ""), 700);
    }
  };
  const external = /^(https?:|tel:|mailto:)/.test(href);
  const props = {
    ref,
    className,
    onPointerMove: onMove,
    onPointerLeave: reset,
    "data-cta": cta,
    ...rest,
  };
  if (external) {
    const ext = href.startsWith("http");
    return (
      <a href={href} {...props} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

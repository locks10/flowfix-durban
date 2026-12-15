"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scrolling wired into GSAP's ticker + ScrollTrigger. */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}

/** Adds `.is-in` to [data-reveal], .split and .draw elements as they enter. */
export function Reveals() {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
    (window as unknown as { __lenis?: Lenis }).__lenis?.scrollTo(0, { immediate: true });

    // measure svg paths for line drawing
    document.querySelectorAll<SVGGeometryElement>(".draw path, .draw line, .draw circle, .draw rect, .draw polyline").forEach((el) => {
      try {
        const len = Math.ceil(el.getTotalLength());
        el.style.setProperty("--len", String(len));
      } catch {}
    });

    const els = document.querySelectorAll("[data-reveal], .split, .draw");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [pathname]);
  return null;
}

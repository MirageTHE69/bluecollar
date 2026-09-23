"use client";

import { useEffect } from "react";

/**
 * Drives the landing page's scroll motion, mirroring the design prototype:
 *  - [data-reveal]      fades/slides in when it enters the viewport
 *  - [data-draw-group]  draws the [data-draw] SVG strokes inside it
 *  - [data-count]       counts a number up (₹ fees)
 *  - [data-parallax]    moves at 0.35× scroll speed (hero blobs)
 *  - [data-how]         fills the step rail and lights each step with scroll progress
 */
export default function LandingMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const countUp = (el: HTMLElement) => {
      const to = Number(el.dataset.count);
      const t0 = performance.now();
      const dur = 1400;
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        const v = Math.round((to * (1 - Math.pow(1 - k, 3))) / 50) * 50;
        el.textContent = (k === 1 ? to : v).toLocaleString("en-IN");
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          if (el.dataset.reveal) el.classList.add("is-in");
          if (el.dataset.drawGroup) requestAnimationFrame(() => el.classList.add("is-drawn"));
          if (el.dataset.count && !reduce) countUp(el);
        }),
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    document
      .querySelectorAll("[data-reveal],[data-draw-group],[data-count]")
      .forEach((el) => io.observe(el));

    const blobs = document.querySelector<HTMLElement>("[data-parallax]");
    const how = document.querySelector<HTMLElement>("[data-how]");
    const lines = how ? Array.from(how.querySelectorAll<HTMLElement>("[data-line]")) : [];
    const steps = how ? Array.from(how.querySelectorAll<HTMLElement>("[data-step]")) : [];

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (blobs && !reduce) blobs.style.transform = `translateY(${y * 0.35}px)`;
      if (how) {
        const r = how.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height * 0.7)));
        lines.forEach((l) => (l.style.transform = `scaleY(${p})`));
        steps.forEach((s) => {
          const on = p >= Number(s.dataset.step) * 0.4 + 0.02;
          s.style.opacity = on ? "1" : "0.18";
          s.style.transform = on ? "none" : "translateY(10px)";
        });
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}

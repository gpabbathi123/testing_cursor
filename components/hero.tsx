"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = { kicker: string; title: string; body: string; href: string; tone: "crimson" | "gold" | "plum" };

const tones = {
  crimson: "bg-crimson text-crimson-ink",
  gold: "bg-gold text-ink",
  plum: "bg-plum text-bg",
};

export function Hero({ slides, labels }: { slides: Slide[]; labels: { pause: string; play: string; prev: string; next: string; shop: string; carousel: string } }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reduced, slides.length]);

  const slide = slides[index];

  return (
    <section className={`relative overflow-hidden border-b-2 border-ink ${tones[slide.tone]}`} aria-roledescription="carousel" aria-label={labels.carousel}>
      <div className="mx-auto grid min-h-[26rem] max-w-6xl items-center gap-6 px-4 py-10 md:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.18em]">{slide.kicker}</p>
          <h1 className="mt-3 max-w-xl text-5xl font-black leading-none md:text-7xl">{slide.title}</h1>
          <p className="mt-4 max-w-lg text-lg font-bold">{slide.body}</p>
          <Link href={slide.href} className="btn btn-ink mt-6">
            {labels.shop}
          </Link>
        </div>
        <div className="hidden justify-self-end md:block" aria-hidden="true">
          <div className="grid h-56 w-56 place-items-center rounded-[2rem] border-2 border-ink bg-card text-7xl font-black text-crimson shadow-chunk">रं</div>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 pb-5">
        <button type="button" className="btn-ghost btn px-3" onClick={() => setIndex((value) => (value - 1 + slides.length) % slides.length)}>
          {labels.prev}
        </button>
        <button type="button" className="btn-ghost btn px-3" onClick={() => setIndex((value) => (value + 1) % slides.length)}>
          {labels.next}
        </button>
        <button type="button" className="btn-ghost btn px-3" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? labels.play : labels.pause}
        </button>
        <div className="ml-auto flex gap-2">
          {slides.map((item, dot) => (
            <button key={item.href} type="button" aria-label={`${labels.carousel} ${dot + 1}`} aria-current={dot === index} className={`h-3 w-3 rounded-full border-2 border-ink ${dot === index ? "bg-ink" : "bg-transparent"}`} onClick={() => setIndex(dot)} />
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo } from "react";

export default function HeroOverlay() {
  const year = useMemo(() => new Date().getFullYear(), []);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-6 pb-10 sm:px-10 sm:pb-14">
        <div className="max-w-xl">
          <p className="text-xs tracking-[0.2em] text-zinc-300/80">
            THREE.JS × GSAP
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            触れるような
            <br />
            3D体験サイト
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-200/80 sm:text-lg sm:leading-8">
            マウスの動きに反応して、空間がわずかに呼吸する。クリックでモードが切り替わります。
          </p>

          <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              data-cta="toggle-mode"
              className="rounded-full bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-950 shadow-sm shadow-black/20 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
            >
              モード切替
            </button>
            <a
              href="#"
              className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-50 backdrop-blur-sm transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
            >
              詳細を見る
            </a>
          </div>

          <p className="mt-8 text-xs text-zinc-400/70">
            © {year} sigma7863
          </p>
        </div>
      </div>
    </div>
  );
}


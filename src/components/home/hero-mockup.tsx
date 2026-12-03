"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Gauge, ShieldCheck } from "lucide-react";
import Image from "next/image";

/** Isometric-style laptop + phone showcase built from real project previews. */
export function HeroMockup({ desktopSrc, mobileSrc, speedLabel, sslLabel }: { desktopSrc: string; mobileSrc: string; speedLabel: string; sslLabel: string }) {
  const reduce = useReducedMotion();
  const float = (delay: number, amount = 8) =>
    reduce ? {} : { animate: { y: [0, -amount, 0] }, transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay } };

  return (
    <div className="relative mx-auto w-full max-w-[640px] [perspective:1800px]" aria-hidden>
      {/* glow */}
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-sky-400/30 via-transparent to-orange-400/30 blur-3xl" />

      <motion.div {...float(0, 6)} className="origin-center [transform:rotateX(8deg)_rotateY(-14deg)_rotateZ(1deg)] [transform-style:preserve-3d]">
        {/* laptop */}
        <div className="rounded-t-2xl border-[10px] border-b-0 border-slate-800 bg-slate-800 shadow-2xl shadow-slate-900/40">
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-white">
            <Image src={desktopSrc} alt="" fill unoptimized priority sizes="640px" className="object-cover object-top" />
          </div>
        </div>
        <div className="mx-auto h-3 w-[108%] -translate-x-[4%] rounded-b-2xl bg-gradient-to-b from-slate-300 to-slate-400 shadow-lg dark:from-slate-600 dark:to-slate-700" />
        <div className="mx-auto h-1.5 w-1/4 rounded-b-lg bg-slate-500/70" />
      </motion.div>

      {/* phone */}
      <motion.div {...float(1.2, 10)} className="absolute -bottom-6 -right-2 w-[28%] min-w-[110px] [transform:rotate(4deg)] sm:-right-6">
        <div className="relative aspect-[390/844] overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-900/50 ring-1 ring-black/10">
          <Image src={mobileSrc} alt="" fill unoptimized sizes="180px" className="object-cover" />
        </div>
      </motion.div>

      {/* floating chips */}
      <motion.div {...float(0.6, 7)} className="absolute -left-3 top-8 flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3.5 py-2.5 text-sm font-bold shadow-xl backdrop-blur sm:-left-8">
        <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
          <Gauge className="size-4" />
        </span>
        {speedLabel}
      </motion.div>
      <motion.div {...float(1.8, 9)} className="absolute -bottom-10 left-6 flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3.5 py-2.5 text-sm font-bold shadow-xl backdrop-blur">
        <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
          <ShieldCheck className="size-4" />
        </span>
        {sslLabel}
      </motion.div>
    </div>
  );
}

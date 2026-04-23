"use client";

import { useId } from "react";

export default function Logo({ size = 32 }: { size?: number }) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PromptLens"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#1e40af" stopOpacity="0.28" />
          <stop offset="65%"  stopColor="#0d1b3e" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#04091a" stopOpacity="0"    />
        </radialGradient>
        <radialGradient id={`${uid}-dot`} cx="35%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f5a623" />
        </radialGradient>
        <filter id={`${uid}-glow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Deep-blue inner glow */}
      <circle cx="20" cy="20" r="19" fill={`url(#${uid}-bg)`} />

      {/* Outer gold ring */}
      <circle cx="20" cy="20" r="18.5" stroke="#f5a623" strokeWidth="1.5" />

      {/* Crosshair ticks — gold, from outer ring inward */}
      <line x1="20"   y1="1.5"  x2="20"   y2="7"    stroke="#f5a623" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="20"   y1="38.5" x2="20"   y2="33"   stroke="#f5a623" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="1.5"  y1="20"   x2="7"    y2="20"   stroke="#f5a623" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="38.5" y1="20"   x2="33"   y2="20"   stroke="#f5a623" strokeWidth="1.4" strokeLinecap="round" />

      {/* Mid blue ring */}
      <circle cx="20" cy="20" r="12.5" stroke="#60a5fa" strokeWidth="1"   strokeOpacity="0.50" />

      {/* Inner blue ring */}
      <circle cx="20" cy="20" r="6.5"  stroke="#60a5fa" strokeWidth="0.75" strokeOpacity="0.35" />

      {/* Center focal dot — gold with glow */}
      <circle cx="20" cy="20" r="2.4" fill={`url(#${uid}-dot)`} filter={`url(#${uid}-glow)`} />
    </svg>
  );
}

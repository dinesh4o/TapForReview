import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export interface DissolveBurstRequest {
  id: number;
  code: string;
  discountPct: number;
  variant: "prism" | "lavender" | "mint";
  sourceRect: DOMRect;
  targetRect: DOMRect;
}

const PALETTES: Record<"prism" | "lavender" | "mint", string[]> = {
  prism: ["#ffffff", "#bae6fd", "#e9d5ff", "#fbcfe8", "#a7f3d0", "#67e8f9", "#ddd6fe"],
  lavender: ["#ffffff", "#ede9fe", "#c4b5fd", "#a78bfa", "#ddd6fe", "#e0e7ff"],
  mint: ["#ffffff", "#d1fae5", "#a7f3d0", "#bae6fd", "#99f6e4", "#e0f2fe"],
};

interface Particle {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  sparkle: boolean;
  jitterAmp: number;
  phase: number;
}

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * High-DPI 2D particle overlay replicating @AetherMaker's left-to-right holographic
 * ticket erosion -> S-curve sparkling dust ribbon -> convergence into Total.
 */
export function CouponDissolveOverlay({
  burst,
  onImpact,
  onFinish,
}: {
  burst: DissolveBurstRequest | null;
  onImpact: () => void;
  onFinish: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const impactCalledRef = useRef(false);

  useEffect(() => {
    if (!burst) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      onImpact();
      onFinish();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { sourceRect, targetRect, variant } = burst;
    const colors = PALETTES[variant];
    const targetCx = targetRect.left + targetRect.width * 0.5;
    const targetCy = targetRect.top + targetRect.height * 0.5;

    const count = 340;
    const particles: Particle[] = [];
    const swingDir = targetCx >= sourceRect.left ? 1 : -1;

    for (let i = 0; i < count; i++) {
      const rx = Math.random();
      const ry = Math.random();
      const sx = sourceRect.left + rx * sourceRect.width;
      const sy = sourceRect.top + ry * sourceRect.height;

      const tx = targetCx + (Math.random() - 0.5) * Math.max(18, targetRect.width * 0.8);
      const ty = targetCy + (Math.random() - 0.5) * Math.max(10, targetRect.height * 0.7);

      const dx = tx - sx;
      const dy = ty - sy;

      // Sweeping S-curve Bézier trajectory mirroring the reference comet ribbon
      const cx1 = sx + dx * 0.28 + swingDir * (38 + Math.random() * 64);
      const cy1 = sy + dy * 0.12 - (24 + Math.random() * 34);
      const cx2 = sx + dx * 0.72 - swingDir * (28 + Math.random() * 54);
      const cy2 = sy + dy * 0.86 + (Math.random() - 0.5) * 32;

      particles.push({
        sx,
        sy,
        tx,
        ty,
        cx1,
        cy1,
        cx2,
        cy2,
        // Progressive left-to-right erosion
        delay: rx * 380 + Math.random() * 90,
        duration: 740 + Math.random() * 240,
        size: 1.4 + Math.random() * 2.6,
        color: colors[i % colors.length],
        sparkle: i % 5 === 0,
        jitterAmp: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    impactCalledRef.current = false;
    const startTime = performance.now();
    const totalMs = 1280;
    const impactMs = 980;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, vw, vh);

      if (!impactCalledRef.current && elapsed >= impactMs) {
        impactCalledRef.current = true;
        onImpact();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const local = elapsed - p.delay;
        if (local < 0) continue;

        const rawT = Math.min(1, local / p.duration);
        const t = easeInOutCubic(rawT);

        // Initial left-to-right dissolve lift & scatter
        const midFlutter = Math.sin(rawT * Math.PI);
        const x =
          cubicBezier(p.sx, p.cx1, p.cx2, p.tx, t) +
          Math.cos(p.phase + rawT * 7) * p.jitterAmp * midFlutter * 0.45;
        const y =
          cubicBezier(p.sy, p.cy1, p.cy2, p.ty, t) +
          Math.sin(p.phase + rawT * 7) * p.jitterAmp * midFlutter * 0.45;

        const alpha = rawT < 0.14 ? rawT / 0.14 : rawT > 0.85 ? (1 - rawT) / 0.15 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = p.color;

        if (p.sparkle) {
          ctx.shadowColor = "#ffffff";
          ctx.shadowBlur = 7;
          const s = p.size * (1.05 + 0.35 * Math.sin(rawT * 14));
          ctx.translate(x, y);
          ctx.beginPath();
          ctx.rect(-s * 0.65, -s * 0.65, s * 1.3, s * 1.3);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, p.size * (0.75 + 0.4 * midFlutter), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < totalMs) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        onFinish();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, vw, vh);
    };
  }, [burst, onImpact, onFinish]);

  if (!burst) return null;

  return <canvas ref={canvasRef} className="coupon-dissolve-canvas" aria-hidden="true" />;
}

/** Scalloped emerald starburst seal shown inside the applied coupon banner. */
export function ScallopCheckSeal() {
  return (
    <span className="coupon-scallop-seal" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <path
          fill="#22c55e"
          d="M12 1.8l2.2 1.7 2.8-.3 1.1 2.6 2.6 1.1-.3 2.8 1.7 2.3-1.7 2.2.3 2.8-2.6 1.1-1.1 2.6-2.8-.3L12 22.2l-2.2-1.7-2.8.3-1.1-2.6-2.6-1.1.3-2.8L1.8 12l1.7-2.2-.3-2.8 2.6-1.1 1.1-2.6 2.8.3L12 1.8z"
        />
        <path
          d="M8.5 12.2l2.3 2.3 4.8-4.9"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** Compact miniature perforated coupon coalescing beside Total Payable. */
export function MiniAppliedCoupon({
  code,
  discountPct,
  variant = "prism",
}: {
  code: string;
  discountPct: number;
  variant?: "prism" | "lavender" | "mint";
}) {
  return (
    <motion.span
      initial={{ scale: 0.45, opacity: 0, filter: "blur(4px)" }}
      animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
      exit={{ scale: 0.65, opacity: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={`mini-coupon-ticket is-${variant}`}
    >
      <span className="mini-coupon-code">{code}</span>
      <span className="mini-coupon-pct">{discountPct}%</span>
    </motion.span>
  );
}

/** Per-digit slot scramble / rolling INR price display triggered on change. */
export function RollingPrice({
  formatted,
  pulseKey,
}: {
  formatted: string;
  pulseKey: string | number;
}) {
  const [displayStr, setDisplayStr] = useState(formatted);
  const [scrambling, setScrambling] = useState(false);
  const prevRef = useRef(formatted);

  useEffect(() => {
    if (prevRef.current === formatted) {
      setDisplayStr(formatted);
      return;
    }
    prevRef.current = formatted;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayStr(formatted);
      return;
    }

    setScrambling(true);
    let step = 0;
    const totalSteps = 8;
    const interval = window.setInterval(() => {
      step++;
      if (step >= totalSteps) {
        window.clearInterval(interval);
        setDisplayStr(formatted);
        setScrambling(false);
        return;
      }
      const next = formatted
        .split("")
        .map((ch) => {
          if (/\d/.test(ch)) {
            return String((Number(ch) + step * 3 + Math.floor(Math.random() * 7)) % 10);
          }
          return ch;
        })
        .join("");
      setDisplayStr(next);
    }, 42);

    return () => window.clearInterval(interval);
  }, [formatted, pulseKey]);

  return (
    <span className={`rolling-price${scrambling ? " is-scrambling" : ""}`}>
      {displayStr.split("").map((ch, idx) => (
        <span key={`${idx}-${scrambling ? "s" : ch}`} className="rp-char">
          {ch}
        </span>
      ))}
    </span>
  );
}

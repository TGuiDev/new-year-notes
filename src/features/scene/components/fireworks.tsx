"use client";

import { useEffect, useRef } from "react";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number };
type Rocket = { x: number; y: number; vy: number; targetY: number; color: string };

const COLORS = ["#ffd166", "#f5776c", "#93c8f2", "#ffb3cb", "#93d9a6", "#fbf9f4"];
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/** Fogos no céu: raros durante a visita, uma queima completa quando `party` liga. */
export function Fireworks({ party }: { party: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partyRef = useRef(party);
  useEffect(() => {
    partyRef.current = party;
  }, [party]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let nextLaunch = last + 900;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = innerWidth;
      height = innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const burst = ({ x, y, color }: Rocket) => {
      const big = partyRef.current;
      const count = big ? 110 : 72;
      const speed = (big ? 190 : 130) * (0.8 + Math.random() * 0.4);
      const second = pick();
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const force = speed * (i % 3 === 0 ? 0.3 + Math.random() * 0.3 : 0.75 + Math.random() * 0.3);
        const max = 1.3 + Math.random() * 0.7;
        sparks.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force, life: max, max, color: i % 3 ? color : second, size: big ? 2.2 : 1.8 });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (now > nextLaunch) {
        rockets.push({ x: width * (0.08 + Math.random() * 0.84), y: height, vy: -height * 0.75, targetY: height * (0.08 + Math.random() * 0.32), color: pick() });
        nextLaunch = now + (partyRef.current ? 160 + Math.random() * 260 : 3200 + Math.random() * 3000);
      }
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      rockets = rockets.filter((r) => {
        r.y += r.vy * dt;
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 16);
        ctx.stroke();
        if (r.y > r.targetY) return true;
        burst(r);
        return false;
      });
      const drag = Math.exp(-1.7 * dt);
      sparks = sparks.filter((s) => {
        s.life -= dt;
        s.vx *= drag;
        s.vy = s.vy * drag + 42 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life <= 0) return false;
        ctx.globalAlpha = (s.life / s.max) * (partyRef.current ? 1 : 0.85);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.13, s.y - s.vy * 0.13);
        ctx.stroke();
        return true;
      });
      frame = requestAnimationFrame(tick);
    };

    resize();
    addEventListener("resize", resize);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 size-full" />;
}

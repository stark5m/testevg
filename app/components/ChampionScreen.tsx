"use client";

import { useEffect, useRef } from "react";
import { Team } from "../types/tournament";

interface Props {
  champion: Team;
  onReset: () => void;
}

export default function ChampionScreen({ champion, onReset }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();

    type P = { x: number; y: number; vx: number; vy: number; size: number; color: string; rot: number; rv: number; life: number; kind: 0 | 1 };
    const palette = ["#e0399a","#7c3acd","#f472b6","#c084fc","#ffffff","#f0c0e8"];
    const ps: P[] = [];

    const spawn = (n: number, iy = -10) => {
      for (let i = 0; i < n; i++) ps.push({
        x: Math.random() * canvas.width,
        y: iy < 0 ? iy : Math.random() * iy,
        vx: (Math.random() - 0.5) * 2.5, vy: Math.random() * 2 + 0.5,
        size: Math.random() * 7 + 3,
        color: palette[~~(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2, rv: (Math.random() - 0.5) * 0.13,
        life: 1, kind: Math.random() > 0.5 ? 0 : 1,
      });
    };

    spawn(100, canvas.height * 0.5);
    const iv = setInterval(() => spawn(4), 160);
    let af: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.rot += p.rv;
        if (p.y > canvas.height) p.life -= 0.07;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(p.life, 0.88);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.kind === 0) ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.55);
        else { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.44, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      af = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(af); clearInterval(iv); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", padding: "0 16px", position: "relative" }}>
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />

      <div className="champion-card scale-in pulse-glow"
        style={{ position: "relative", zIndex: 1, maxWidth: 460, width: "100%", textAlign: "center", opacity: 0 }}>
        <div style={{ padding: "40px 44px 36px" }}>
          <div className="float" style={{ fontSize: 54, marginBottom: 22, lineHeight: 1 }}>🏆</div>
          <p className="eyebrow" style={{ marginBottom: 10 }}>Campeão do torneio</p>
          <h2 style={{
            fontSize: 38, fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: 10,
            background: "linear-gradient(110deg, #f472b6 0%, #c084fc 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>
            {champion.name}
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 30 }}>
            Parabéns ao melhor squad! 🎉
          </p>
          <hr className="divider" style={{ marginBottom: 24 }} />
          <button className="btn btn-primary" onClick={onReset} style={{ fontSize: 13, padding: "10px 28px" }}>
            Novo campeonato
          </button>
        </div>
      </div>
    </div>
  );
}

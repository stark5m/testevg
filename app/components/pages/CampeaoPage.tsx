"use client";

import { useEffect, useRef, useState } from "react";
import { Team } from "../../types/tournament";

interface Props {
  champion: Team;
  onReset: () => void;
}

export default function CampeaoPage({ champion, onReset }: Props) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const [show, setShow] = useState(false);
  const [showName, setShowName] = useState(false);

  // Staggered entrance
  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), 200);
    const t2 = setTimeout(() => setShowName(true), 900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Canvas fireworks + confetti
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();

    interface Particle {
      x: number; y: number; vx: number; vy: number;
      w: number; h: number; color: string;
      life: number; maxLife: number;
      kind: "rect" | "circle" | "ribbon" | "spark";
      rot: number; rv: number; wobble: number; wobbleSpeed: number;
    }

    const palette = [
      "#e0399a","#f472b6","#fb7185","#c084fc","#a855f7",
      "#ffffff","#fde68a","#34d399","#60a5fa","#f97316",
    ];
    const ps: Particle[] = [];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);

    // Explode firework from point
    const firework = (cx: number, cy: number, n = 120, speed = 11) => {
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2 + rnd(-0.15, 0.15);
        const s     = speed * rnd(0.3, 1.1);
        const kind  = Math.random() < 0.55 ? "rect" : Math.random() < 0.6 ? "circle" : "spark";
        ps.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * s,
          vy: Math.sin(angle) * s - rnd(1, 3),
          w: kind === "spark" ? rnd(1.5, 3) : rnd(5, 11),
          h: kind === "spark" ? rnd(8, 18) : rnd(4, 9),
          color: palette[~~(Math.random() * palette.length)],
          life: 1,
          maxLife: kind === "spark" ? rnd(40, 70) : rnd(80, 140),
          kind, rot: rnd(0, Math.PI * 2),
          rv: rnd(-0.18, 0.18),
          wobble: rnd(0, Math.PI * 2),
          wobbleSpeed: rnd(0.05, 0.12),
        });
      }
    };

    // Continuous confetti rain from top
    const rain = () => {
      const n = canvas.width < 600 ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const kind = Math.random() < 0.6 ? "rect" : Math.random() < 0.5 ? "circle" : "ribbon";
        ps.push({
          x: rnd(0, canvas.width), y: rnd(-30, -5),
          vx: rnd(-1.5, 1.5), vy: rnd(2, 5),
          w: rnd(6, 13), h: kind === "ribbon" ? rnd(14, 22) : rnd(5, 11),
          color: palette[~~(Math.random() * palette.length)],
          life: 1, maxLife: rnd(160, 260),
          kind, rot: rnd(0, Math.PI * 2),
          rv: rnd(-0.08, 0.08),
          wobble: rnd(0, Math.PI * 2),
          wobbleSpeed: rnd(0.03, 0.07),
        });
      }
    };

    // Wave of fireworks on entry
    const launchWave = (positions: number[][], delay: number) =>
      positions.map(([x, y], i) =>
        setTimeout(() => firework(x, y), delay + i * 180)
      );

    const w = canvas.width, h = canvas.height;
    const timers: ReturnType<typeof setTimeout>[] = [
      // Wave 1 — spread across top
      ...launchWave([[w*0.1,h*0.2],[w*0.5,h*0.1],[w*0.9,h*0.2]], 0),
      // Wave 2 — sides
      ...launchWave([[w*0.2,h*0.45],[w*0.8,h*0.4]], 350),
      // Wave 3 — center explosion
      ...launchWave([[w*0.5,h*0.3]], 700),
      // Wave 4 — corners
      ...launchWave([[w*0.05,h*0.35],[w*0.95,h*0.35],[w*0.3,h*0.55],[w*0.7,h*0.5]], 1100),
      // Wave 5 — celebration burst at center
      ...launchWave([[w*0.5,h*0.25],[w*0.25,h*0.15],[w*0.75,h*0.15]], 1800),
    ];

    const rainInterval  = setInterval(rain, 45);
    // Periodic re-bursts to keep the party going
    const reBurstInterval = setInterval(() => {
      firework(rnd(w*0.1, w*0.9), rnd(h*0.05, h*0.5), 80, 9);
    }, 2200);

    let af: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.wobble += p.wobbleSpeed;
        p.x  += p.vx + Math.sin(p.wobble) * 0.6;
        p.y  += p.vy;
        p.vy += p.kind === "spark" ? 0.25 : 0.12;
        p.vx *= 0.985;
        p.vy *= 0.995;
        p.rot += p.rv;
        p.life -= 1 / p.maxLife;

        if (p.life <= 0 || p.y > canvas.height + 40) { ps.splice(i, 1); continue; }

        const alpha = p.life < 0.25 ? p.life / 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle   = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "spark") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth   = p.w;
          ctx.lineCap     = "round";
          ctx.globalAlpha *= 0.75;
          ctx.beginPath();
          ctx.moveTo(0, -p.h / 2);
          ctx.lineTo(0,  p.h / 2);
          ctx.stroke();
        } else if (p.kind === "ribbon") {
          // Wavy ribbon
          ctx.beginPath();
          ctx.moveTo(-p.w / 2, -p.h / 2);
          ctx.bezierCurveTo(p.w, -p.h / 4, -p.w, p.h / 4, p.w / 2, p.h / 2);
          ctx.lineWidth   = 2.5;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha *= 0.85;
          ctx.stroke();
        } else {
          // rect with slight perspective squish
          const scaleY = 0.4 + 0.6 * Math.abs(Math.cos(p.rot));
          ctx.scale(1, scaleY);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      af = requestAnimationFrame(draw);
    };
    draw();

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(af);
      clearInterval(rainInterval);
      clearInterval(reBurstInterval);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      background: "radial-gradient(ellipse at 50% 40%, rgba(124,58,205,0.15) 0%, transparent 60%), var(--bg)",
    }}>
      {/* Canvas */}
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />

      {/* Spotlight */}
      <div style={{
        position: "fixed",
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: 600, height: 600,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(224,57,154,0.08) 0%, transparent 70%)",
        animation: "spotlight-pulse 2.5s ease-in-out infinite",
        pointerEvents: "none", zIndex: 0,
      }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "0 24px", maxWidth: 600, width: "100%" }}>

        {/* Trophy */}
        <div style={{
          marginBottom: 28,
          display: "inline-block",
          transform: show ? "translateY(0) scale(1)" : "translateY(30px) scale(0.5)",
          opacity: show ? 1 : 0,
          transition: "all 0.7s cubic-bezier(0.2,0.8,0.2,1)",
          animation: show ? "trophy-float 3s 0.7s ease-in-out infinite" : "none",
          filter: "drop-shadow(0 0 30px rgba(224,57,154,0.5))",
        }}>
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <defs>
              <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f472b6"/>
                <stop offset="50%" stopColor="#c084fc"/>
                <stop offset="100%" stopColor="#e0399a"/>
              </linearGradient>
            </defs>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M6 9H4.5a2.5 2.5 0 010-5H6"/>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M18 9h1.5a2.5 2.5 0 000-5H18"/>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M4 22h16"/>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
            <path stroke="url(#tg)" strokeWidth="1.4" d="M18 2H6v7a6 6 0 0012 0V2z"/>
          </svg>
        </div>

        {/* "Campeão" label */}
        <div style={{
          transform: show ? "translateY(0)" : "translateY(20px)",
          opacity: show ? 1 : 0,
          transition: "all 0.5s 0.4s ease-out",
          marginBottom: 12,
        }}>
          <span className="chip chip-pink" style={{ fontSize: 11, padding: "5px 14px", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Campeão do Torneio
          </span>
        </div>

        {/* Champion name — big reveal */}
        <div style={{
          transform: showName ? "translateY(0) scale(1)" : "translateY(40px) scale(0.85)",
          opacity: showName ? 1 : 0,
          transition: "all 0.8s cubic-bezier(0.2,0.8,0.2,1)",
          marginBottom: 14,
        }}>
          <h1 style={{
            fontSize: "clamp(36px, 8vw, 72px)",
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.0,
            background: "linear-gradient(110deg, #fff 0%, #f8b4d9 30%, #c084fc 60%, #f472b6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 20px rgba(224,57,154,0.4))",
          }}>
            {champion.name}
          </h1>
        </div>

        {/* Tagline */}
        <div style={{
          transform: showName ? "translateY(0)" : "translateY(16px)",
          opacity: showName ? 1 : 0,
          transition: "all 0.6s 0.3s ease-out",
          marginBottom: 48,
        }}>
          <p style={{ fontSize: 16, color: "rgba(240,240,250,0.45)", fontWeight: 400 }}>
            Melhor squad do torneio · Valorant Girls 2025
          </p>
        </div>

        {/* Decorative stars */}
        <div style={{
          display: "flex", justifyContent: "center", gap: 12, marginBottom: 48,
          transform: showName ? "translateY(0)" : "translateY(16px)",
          opacity: showName ? 1 : 0,
          transition: "all 0.5s 0.5s ease-out",
        }}>
          {[0,1,2,3,4].map((i) => (
            <svg key={i} width={i === 2 ? 22 : 14} height={i === 2 ? 22 : 14} viewBox="0 0 24 24"
              fill={i % 2 === 0 ? "#f472b6" : "#c084fc"}
              style={{ animation: `star-float ${2 + i * 0.2}s ${i * 0.1}s ease-in-out infinite`, display: "inline-block" }}
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          ))}
        </div>

        {/* Button */}
        <div style={{
          transform: showName ? "translateY(0)" : "translateY(16px)",
          opacity: showName ? 1 : 0,
          transition: "all 0.5s 0.7s ease-out",
        }}>
          <button
            className="btn btn-secondary"
            onClick={onReset}
            style={{ fontSize: 13, padding: "11px 28px" }}
          >
            Novo campeonato
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spotlight-pulse {
          0%,100% { opacity: 0.7; transform: translate(-50%,-50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%,-50%) scale(1.15); }
        }
        @keyframes trophy-float {
          0%,100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-14px) scale(1.03); }
        }
        @keyframes star-float {
          0%,100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(10deg); }
        }
      `}</style>
    </div>
  );
}

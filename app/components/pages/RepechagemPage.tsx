"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Team, Match } from "../../types/tournament";
import MatchCard from "../MatchCard";

interface Props {
  matches: Match[];
  candidates: Team[];
  repechageWinner: Team | null;
  onConfirmRepechage: (winner: Team) => void;
  onAddMap: (matchId: string, scoreA: string, scoreB: string) => void;
  onSetResult: (matchId: string, winner: Team, scoreA: string, scoreB: string) => void;
  semisReady: boolean;
  canAdvance: boolean;
  onAdvance: () => void;
}

export default function RepechagemPage({
  matches, candidates, repechageWinner, onConfirmRepechage,
  onAddMap, onSetResult, semisReady, canAdvance, onAdvance,
}: Props) {
  const s1 = matches.find((m) => m.id === "s1")!;
  const s2 = matches.find((m) => m.id === "s2")!;

  return (
    <div className="container fade-up" style={{ paddingTop: 40, paddingBottom: 60 }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 44 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #7c3acd, #a855f7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(124,58,205,0.5)",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
              <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
            </svg>
          </div>
          <div>
            <p className="eyebrow">Etapa 2 de 3</p>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>Repescagem + Semifinal</h1>
          </div>
        </div>
        <p className="body-sm" style={{ maxWidth: 520 }}>
          Um dos times eliminados retorna via sorteio e enfrenta o Vencedor C na Semifinal 2.
        </p>
      </div>

      {/* ── Draw or result ── */}
      {!repechageWinner ? (
        <SpinWheel candidates={candidates} onReveal={onConfirmRepechage} />
      ) : (
        <DrawResult winner={repechageWinner} candidates={candidates} />
      )}

      {/* ── Semis ── */}
      {semisReady && (
        <div className="fade-up" style={{ marginTop: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, var(--pink), #d946a8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 16px rgba(224,57,154,0.35)",
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 3z"/>
              </svg>
            </div>
            <div>
              <p className="eyebrow">Próxima etapa</p>
              <h2 style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>Semifinais</h2>
            </div>
            {s1.winner && s2.winner && (
              <span className="chip chip-green" style={{ marginLeft: "auto" }}>Concluídas</span>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginBottom: 40 }}>
            <MatchCard match={s1} label="Semifinal 1" onAddMap={onAddMap} onSetResult={onSetResult} />
            <MatchCard match={s2} label="Semifinal 2" onAddMap={onAddMap} onSetResult={onSetResult} />
          </div>
        </div>
      )}

      {/* ── Advance ── */}
      {semisReady && (
        <div style={{
          borderTop: "1px solid var(--border)", paddingTop: 32,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 16,
        }}>
          <div>
            {canAdvance
              ? <p style={{ fontSize: 13, color: "var(--green)", fontWeight: 600 }}>✓ Semifinais concluídas — pronto para a Grande Final</p>
              : <p className="body-sm">Conclua as semifinais para avançar</p>}
          </div>
          <button
            className="btn btn-primary"
            onClick={onAdvance}
            disabled={!canAdvance}
            style={{ fontSize: 14, padding: "12px 32px", gap: 10 }}
          >
            Ir para a Grande Final
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SPINNING WHEEL
═══════════════════════════════════════════════════════════ */

type WheelPhase = "idle" | "spinning" | "stopped" | "revealed";

// Segment palette — 3 distinct looks
const SEG = [
  { base: "#9d2066", mid: "#d4308b", light: "#f472b6", text: "#ffe0f0" },
  { base: "#4a1899", mid: "#7c3acd", light: "#c084fc", text: "#eed0ff" },
  { base: "#0e4a7a", mid: "#1a6eae", light: "#60a5fa", text: "#cce8ff" },
];

// ── Easing: C1-continuous ease-in → plateau → quartic ease-out ──
// Velocity is matched at every transition — no sudden jumps.
// t: 0→1  returns: 0→1 (position along total rotation)
//
// Solved for C1 continuity with t1=0.20, t2=0.45:
//   pos1 ≈ 0.205,  pos2 ≈ 0.718
//   shared velocity ≈ 2.05  (all three phases match at junctions)
function spinEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const t1 = 0.20, pos1 = 0.205;
  const t2 = 0.45, pos2 = 0.718;
  if (t < t1) {
    // Quadratic ease-in
    return pos1 * Math.pow(t / t1, 2);
  }
  if (t < t2) {
    // Linear plateau — same velocity as end of ease-in & start of ease-out
    return pos1 + (pos2 - pos1) * ((t - t1) / (t2 - t1));
  }
  // Quartic ease-out
  const s = (t - t2) / (1 - t2);
  return pos2 + (1 - pos2) * (1 - Math.pow(1 - s, 4));
}

function SpinWheel({ candidates, onReveal }: { candidates: Team[]; onReveal: (t: Team) => void }) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const phaseRef     = useRef<WheelPhase>("idle");
  const rotRef       = useRef(0);        // current rotation (radians)
  const startTimeRef = useRef(0);        // spin start timestamp
  const totalRotRef  = useRef(0);        // total radians to spin
  const rafRef       = useRef(0);
  const pointerRef   = useRef(0);        // pointer wobble (radians)
  const burstRef     = useRef<BurstP[]>([]);
  const winnerIdxRef = useRef(0);
  const glowRef      = useRef(0);        // 0→1 glow after stop
  const prevSegRef   = useRef(-1);       // for pointer tick detection

  const DURATION = 9500; // ms — total spin duration

  const [phase, setPhase]       = useState<WheelPhase>("idle");
  const [winnerTeam, setWinner] = useState<Team | null>(null);

  const N      = candidates.length; // always 3
  const SIZE   = 380;
  const CX     = SIZE / 2;
  const CY     = SIZE / 2;
  const RADIUS = SIZE / 2 - 28;

  // ── Draw everything ──
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, SIZE, SIZE);

    const rot     = rotRef.current;
    const phase   = phaseRef.current;
    const segAngle = (Math.PI * 2) / N;
    const winIdx  = winnerIdxRef.current;
    const glow    = glowRef.current;

    // ── Outer ring shadow ──
    ctx.save();
    ctx.shadowBlur   = 40;
    ctx.shadowColor  = "rgba(168,85,247,0.4)";
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS + 10, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(168,85,247,0.3)";
    ctx.lineWidth   = 2;
    ctx.stroke();
    ctx.restore();

    // ── Segments ──
    for (let i = 0; i < N; i++) {
      const startA = rot - Math.PI / 2 + i * segAngle;
      const endA   = startA + segAngle;
      const midA   = startA + segAngle / 2;
      const isWin  = phase === "stopped" || phase === "revealed" ? i === winIdx : false;
      const c      = SEG[i];

      // Fill gradient
      const grad = ctx.createRadialGradient(CX, CY, 0, CX, CY, RADIUS);
      grad.addColorStop(0,   isWin && glow > 0.3 ? `rgba(255,255,255,${glow * 0.18})` : c.mid + "55");
      grad.addColorStop(0.5, c.mid);
      grad.addColorStop(1,   c.base);

      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.arc(CX, CY, RADIUS, startA, endA);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Winner glow overlay
      if (isWin && glow > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.arc(CX, CY, RADIUS, startA, endA);
        ctx.closePath();
        ctx.fillStyle = `rgba(255,200,255,${glow * 0.25})`;
        ctx.fill();
        ctx.shadowBlur  = 40 * glow;
        ctx.shadowColor = c.light;
        ctx.strokeStyle = `rgba(255,255,255,${glow * 0.6})`;
        ctx.lineWidth   = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Divider lines
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + Math.cos(startA) * RADIUS, CY + Math.sin(startA) * RADIUS);
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth   = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + Math.cos(startA) * RADIUS, CY + Math.sin(startA) * RADIUS);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth   = 1.5;
      ctx.stroke();

      // Team name — arc text simulation via rotation
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(midA);
      const labelR = RADIUS * 0.62;
      ctx.translate(labelR, 0);
      ctx.rotate(Math.PI / 2); // read upward when pointing out

      const name  = candidates[i].name;
      const fsize = name.length > 14 ? 11 : name.length > 10 ? 12 : 13;
      ctx.font      = `700 ${fsize}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.shadowBlur   = isWin && glow > 0.5 ? 15 : 6;
      ctx.shadowColor  = c.light;
      ctx.fillStyle    = isWin && glow > 0.5 ? "#ffffff" : c.text;
      ctx.fillText(name, 0, 0);
      ctx.restore();

      // Emoji / number near edge
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(midA);
      ctx.translate(RADIUS * 0.88, 0);
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = isWin && glow > 0.3 ? "#fff" : "rgba(255,255,255,0.45)";
      ctx.fillText(["💜", "🌸", "✨"][i], 0, 5);
      ctx.restore();
    }

    // ── Outer rim ──
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    // ── Centre hub ──
    const hubGrad = ctx.createRadialGradient(CX, CY, 0, CX, CY, 22);
    hubGrad.addColorStop(0, "#2a1a4e");
    hubGrad.addColorStop(1, "#0c0c1d");
    ctx.beginPath();
    ctx.arc(CX, CY, 22, 0, Math.PI * 2);
    ctx.fillStyle   = hubGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(168,85,247,0.5)";
    ctx.lineWidth   = 2;
    ctx.stroke();
    // Hub dot
    ctx.beginPath();
    ctx.arc(CX, CY, 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(168,85,247,0.8)";
    ctx.fill();

    // ── Pointer (top) ──
    const pw     = pointerRef.current; // wobble
    const pTipX  = CX + Math.sin(pw * 0.04) * 4;
    const pTipY  = CY - RADIUS - 4;
    const pBaseL = CX - 12 + Math.sin(pw * 0.04) * 2;
    const pBaseR = CX + 12 + Math.sin(pw * 0.04) * 2;
    const pBaseY = pTipY - 22;

    ctx.save();
    ctx.shadowBlur  = 12;
    ctx.shadowColor = "rgba(224,57,154,0.7)";
    ctx.beginPath();
    ctx.moveTo(pTipX, pTipY);
    ctx.lineTo(pBaseL, pBaseY);
    ctx.lineTo(pBaseR, pBaseY);
    ctx.closePath();
    ctx.fillStyle = phase === "stopped" || phase === "revealed"
      ? `rgba(255,180,220,${0.6 + glow * 0.4})`
      : "rgba(255,120,180,0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth   = 1.5;
    ctx.stroke();
    ctx.restore();

    // ── Burst particles ──
    const bps = burstRef.current;
    for (let i = bps.length - 1; i >= 0; i--) {
      const p = bps[i];
      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += 0.07;
      p.vx *= 0.97;
      p.life -= p.decay;
      if (p.life <= 0) { bps.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot += p.rv);
      ctx.fillRect(-p.s / 2, -p.s * 0.4, p.s, p.s * 0.7);
      ctx.restore();
    }
  }, [CX, CY, N, RADIUS, SIZE, candidates]);

  // ── Animation loop — time-based easing ──
  const loop = useCallback(() => {
    const now     = performance.now();
    const elapsed = now - startTimeRef.current;
    const t       = Math.min(elapsed / DURATION, 1);
    const pos     = spinEase(t);

    rotRef.current = totalRotRef.current * pos;

    // Pointer tick: detect segment crossings and wobble
    const segAngle = (Math.PI * 2) / N;
    const curSeg   = Math.floor((((-rotRef.current) % (Math.PI * 2)) + Math.PI * 2) / segAngle) % N;
    if (curSeg !== prevSegRef.current) {
      prevSegRef.current = curSeg;
      // Wobble strength proportional to current velocity (derivative of spinEase)
      const vel = t < 0.20 ? t / 0.20
        : t < 0.45 ? 1
        : Math.pow(1 - (t - 0.45) / 0.55, 3);
      pointerRef.current = vel * 0.18; // radians
    }
    // Decay pointer wobble
    if (pointerRef.current > 0) pointerRef.current = Math.max(0, pointerRef.current - 0.008);

    render();

    if (t < 1) {
      rafRef.current = requestAnimationFrame(loop);
    } else {
      // Landed — start glow
      rotRef.current   = totalRotRef.current;
      phaseRef.current = "stopped";
      setPhase("stopped");

      const growGlow = () => {
        glowRef.current = Math.min(1, glowRef.current + 0.018);
        render();
        if (glowRef.current < 1) rafRef.current = requestAnimationFrame(growGlow);
        else setTimeout(spawnBurst, 150);
      };
      setTimeout(() => { rafRef.current = requestAnimationFrame(growGlow); }, 300);
    }
  }, [N, DURATION, render]);

  // ── Burst particles spawner ──
  const spawnBurst = useCallback(() => {
    const winIdx = winnerIdxRef.current;
    const segAngle = (Math.PI * 2) / N;
    const midA     = totalRotRef.current - Math.PI / 2 + winIdx * segAngle + segAngle / 2;
    const bx       = CX + Math.cos(midA) * RADIUS * 0.7;
    const by       = CY + Math.sin(midA) * RADIUS * 0.7;
    const colors   = [SEG[winIdx].light, "#ffffff", "#f472b6", "#c084fc", "#fbbf24"];

    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd   = Math.random() * 5 + 1.5;
      burstRef.current.push({
        x: bx, y: by,
        vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd - 2,
        s: Math.random() * 7 + 3,
        color: colors[~~(Math.random() * colors.length)],
        life: 1, decay: 0.012 + Math.random() * 0.01,
        rot: 0, rv: (Math.random() - 0.5) * 0.2,
      });
    }

    // Animate burst then reveal
    const burstLoop = () => {
      render();
      if (burstRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(burstLoop);
      } else {
        phaseRef.current = "revealed";
        setPhase("revealed");
        setWinner(candidates[winnerIdxRef.current]);
        onReveal(candidates[winnerIdxRef.current]);
      }
    };
    rafRef.current = requestAnimationFrame(burstLoop);
  }, [CX, CY, N, RADIUS, candidates, onReveal, render]);

  // ── Start spin ──
  const startSpin = useCallback(() => {
    if (phaseRef.current !== "idle" || candidates.length === 0) return;

    // Pick winner
    const winIdx = Math.floor(Math.random() * N);
    winnerIdxRef.current = winIdx;

    // Calculate target rotation: spin 10-12 full turns + land somewhere inside winner segment
    const segAngle = (Math.PI * 2) / N;
    // pointer sits at -π/2; segment i spans [rot - π/2 + i*seg, rot - π/2 + (i+1)*seg]
    // we want the pointer to land at a random offset inside the segment (with small margin from edges)
    const margin       = segAngle * 0.12;
    const randomOffset = margin + Math.random() * (segAngle - 2 * margin);
    const baseRot   = -(winIdx * segAngle + randomOffset);
    const extraRots = (10 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    totalRotRef.current  = baseRot + extraRots;
    rotRef.current       = 0;
    glowRef.current      = 0;
    burstRef.current     = [];
    prevSegRef.current   = -1;
    pointerRef.current   = 0;

    phaseRef.current        = "spinning";
    startTimeRef.current    = performance.now();
    setPhase("spinning");
    rafRef.current = requestAnimationFrame(loop);
  }, [N, candidates, loop]);

  // Initial render
  useEffect(() => {
    render();
    return () => cancelAnimationFrame(rafRef.current);
  }, [render]);

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>

        {/* Candidates labels above */}
        {phase === "idle" && (
          <div className="fade-up" style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {candidates.map((t, i) => (
              <div key={t.id} style={{
                padding: "8px 16px", borderRadius: 8,
                background: `${SEG[i].mid}18`,
                border: `1px solid ${SEG[i].mid}44`,
                fontSize: 12, fontWeight: 600, color: SEG[i].light,
              }}>
                {t.name}
              </div>
            ))}
          </div>
        )}

        {/* Wheel */}
        <div style={{ position: "relative" }}>
          {/* Outer glow ring */}
          <div style={{
            position: "absolute", inset: -16,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(124,58,205,0.15) 0%, transparent 70%)",
            animation: phase === "spinning" ? "wheel-glow 0.8s ease-in-out infinite" : "none",
            pointerEvents: "none",
          }} />

          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            style={{
              display: "block",
              borderRadius: "50%",
              cursor: phase === "idle" ? "default" : "default",
              maxWidth: "100%",
              filter: phase === "spinning"
                ? "drop-shadow(0 0 20px rgba(168,85,247,0.5))"
                : phase === "stopped" || phase === "revealed"
                ? "drop-shadow(0 0 30px rgba(224,57,154,0.6))"
                : "none",
              transition: "filter 0.5s",
            }}
          />
        </div>

        {/* CTA / status */}
        {phase === "idle" && (
          <div className="fade-up" style={{ textAlign: "center" }}>
            <p className="body-sm" style={{ marginBottom: 16 }}>
              Clique no botão para girar a roleta e sortear o time repescado
            </p>
            <button
              className="btn btn-repechage"
              onClick={startSpin}
              style={{ fontSize: 15, padding: "14px 44px", gap: 10 }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0118.8-4.3M22 12.5a10 10 0 01-18.8 4.2"/>
              </svg>
              Girar a roleta
            </button>
          </div>
        )}

        {phase === "spinning" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", marginBottom: 8 }}>
              {[0,1,2].map((i) => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: "var(--purple)",
                  animation: `bounce-dot 0.7s ${i * 0.12}s ease-in-out infinite`,
                }} />
              ))}
            </div>
            <p style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 500 }}>Sorteando...</p>
          </div>
        )}

        {(phase === "stopped" || phase === "revealed") && winnerTeam && (
          <WinnerReveal team={winnerTeam} />
        )}
      </div>

      <style>{`
        @keyframes wheel-glow {
          0%,100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes bounce-dot {
          0%,100% { transform: translateY(0); opacity: 0.3; }
          50% { transform: translateY(-9px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

/* ── Winner reveal panel ── */
function WinnerReveal({ team }: { team: Team }) {
  return (
    <div className="scale-up" style={{
      textAlign: "center",
      background: "linear-gradient(135deg, rgba(224,57,154,0.1), rgba(124,58,205,0.12))",
      border: "1px solid rgba(224,57,154,0.35)",
      borderRadius: 16, padding: "24px 40px",
      minWidth: 280,
      boxShadow: "0 0 50px rgba(224,57,154,0.15), 0 0 100px rgba(124,58,205,0.1)",
    }}>
      <div style={{ fontSize: 36, marginBottom: 10 }}>🎉</div>
      <p className="eyebrow" style={{ color: "#c084fc", marginBottom: 6 }}>Time repescado</p>
      <p style={{
        fontSize: 24, fontWeight: 900, letterSpacing: "-0.02em",
        background: "linear-gradient(110deg, #f472b6, #c084fc)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
        marginBottom: 8,
      }}>
        {team.name}
      </p>
      <p className="body-sm" style={{ fontSize: 12 }}>Avança para a <strong style={{ color: "var(--text-1)" }}>Semifinal 2</strong></p>
    </div>
  );
}

/* ── Draw result (already done) ── */
function DrawResult({ winner, candidates }: { winner: Team; candidates: Team[] }) {
  return (
    <div className="fade-up" style={{
      background: "rgba(124,58,205,0.07)",
      border: "1px solid rgba(124,58,205,0.25)",
      borderRadius: 16, padding: "24px 28px",
      display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
        background: "linear-gradient(180deg, var(--purple), #a855f7)",
        borderRadius: "16px 0 0 16px",
      }} />
      <div style={{ flex: 1, minWidth: 160, paddingLeft: 14 }}>
        <p className="eyebrow" style={{ color: "#c084fc", marginBottom: 6 }}>Time repescado</p>
        <p style={{ fontSize: 20, fontWeight: 900, color: "#ead0ff", letterSpacing: "-0.02em" }}>{winner.name}</p>
        <p className="body-sm" style={{ marginTop: 5 }}>→ Semifinal 2</p>
      </div>
      <div style={{ flex: 1, minWidth: 160 }}>
        <p className="eyebrow" style={{ marginBottom: 8 }}>Eliminados definitivamente</p>
        {candidates.filter((t) => t.id !== winner.id).map((t) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
            <span style={{ fontSize: 11, color: "var(--red)" }}>✕</span>
            <span style={{ fontSize: 13, color: "var(--text-3)", textDecoration: "line-through" }}>{t.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Types ── */
interface BurstP {
  x: number; y: number; vx: number; vy: number;
  s: number; color: string; life: number; decay: number;
  rot: number; rv: number;
}

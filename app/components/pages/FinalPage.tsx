"use client";

import { Match, Team } from "../../types/tournament";
import MatchCard from "../MatchCard";

interface Props {
  matches: Match[];
  onAddMap: (matchId: string, scoreA: string, scoreB: string) => void;
  onSetResult: (matchId: string, winner: Team, scoreA: string, scoreB: string) => void;
}

export default function FinalPage({ matches, onAddMap, onSetResult }: Props) {
  const f  = matches.find((m) => m.id === "f")!;
  const s1 = matches.find((m) => m.id === "s1")!;
  const s2 = matches.find((m) => m.id === "s2")!;

  const isTBD = !f.teamA || !f.teamB;

  return (
    <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column" }}>

      {/* Dark hero section */}
      <div style={{
        background: "linear-gradient(180deg, rgba(124,58,205,0.08) 0%, transparent 100%)",
        borderBottom: "1px solid var(--border)",
        paddingTop: 60, paddingBottom: 48,
        textAlign: "center",
      }}>
        <div className="container">
          <div style={{ marginBottom: 16 }}>
            <span className="chip chip-pink" style={{ fontSize: 10 }}>Etapa Final</span>
          </div>
          <h1 style={{
            fontSize: 44, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.05,
            background: "linear-gradient(110deg, #f472b6 0%, #c084fc 50%, #f472b6 100%)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            animation: "gradient-shift 3s linear infinite",
            marginBottom: 14,
          }}>
            Grande Final
          </h1>
          <p className="body-sm" style={{ maxWidth: 420, margin: "0 auto" }}>
            Os dois melhores times do torneio se enfrentam. Apenas um será campeão.
          </p>

          {/* Finalist names */}
          {!isTBD && (
            <div className="fade-up" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 28, flexWrap: "wrap" }}>
              <FinalistBadge team={f.teamA!} side="A" />
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span style={{
                  fontSize: 11, fontWeight: 800, letterSpacing: "0.15em",
                  color: "var(--text-3)", textTransform: "uppercase",
                }}>vs</span>
                <div style={{ width: 1, height: 20, background: "var(--border)" }} />
              </div>
              <FinalistBadge team={f.teamB!} side="B" />
            </div>
          )}
        </div>
      </div>

      {/* Match card — centered */}
      <div className="container" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 48, paddingBottom: 48, gap: 40 }}>

        {isTBD ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "var(--text-3)" }}>
            <div style={{ marginBottom: 16, opacity: 0.35 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 00-.586-1.414L12 12l-4.414 4.414A2 2 0 007 17.828V22M7 2v4.172a2 2 0 00.586 1.414L12 12l4.414-4.414A2 2 0 0017 6.172V2"/>
            </svg>
          </div>
            <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text-2)", marginBottom: 6 }}>Aguardando as semifinais</p>
            <p className="body-sm">Os finalistas serão definidos após as semifinais na página anterior.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            {/* Special wrapper for final card */}
            <div style={{ position: "relative" }}>
              {/* Outer glow */}
              {!f.winner && (
                <div style={{
                  position: "absolute", inset: -24,
                  borderRadius: 28,
                  background: "radial-gradient(ellipse at 50% 50%, rgba(224,57,154,0.12) 0%, transparent 70%)",
                  animation: "pulse-outer 3s ease-in-out infinite",
                  pointerEvents: "none",
                }} />
              )}
              <div style={{ transform: "scale(1.05)", transformOrigin: "top center" }}>
                <MatchCard match={f} label="Final" onAddMap={onAddMap} onSetResult={onSetResult} />
              </div>
            </div>

            {/* Semi results summary */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              {[s1, s2].map((s, i) => s.winner && (
                <div key={s.id} style={{
                  padding: "8px 14px", borderRadius: 8,
                  background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)",
                  fontSize: 12, color: "var(--text-3)",
                  display: "flex", alignItems: "center", gap: 8,
                }}>
                  <span style={{ color: "var(--green)", fontSize: 10 }}>✓</span>
                  <span>SF{i + 1}:</span>
                  <span style={{ color: "var(--text-1)", fontWeight: 600 }}>{s.winner.name}</span>
                  <span style={{ color: "var(--text-3)" }}>venceu {s.scoreA}×{s.scoreB}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse-outer {
          0%,100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.02); }
        }
        @keyframes gradient-shift {
          from { background-position: 0% center; }
          to { background-position: 200% center; }
        }
      `}</style>
    </div>
  );
}

function FinalistBadge({ team, side }: { team: Team; side: "A" | "B" }) {
  return (
    <div style={{
      padding: "12px 20px",
      borderRadius: 12,
      background: side === "A" ? "rgba(224,57,154,0.08)" : "rgba(124,58,205,0.08)",
      border: `1px solid ${side === "A" ? "rgba(224,57,154,0.25)" : "rgba(124,58,205,0.25)"}`,
      textAlign: "center",
      minWidth: 140,
    }}>
      <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 4, fontWeight: 500 }}>Finalista {side}</div>
      <div style={{ fontSize: 15, fontWeight: 800 }}>{team.name}</div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Match, Team } from "../types/tournament";
import MatchCard from "./MatchCard";

interface Props {
  teams: Team[];
  matches: Match[];
  repechageCandidates: Team[];
  repechageWinner: Team | null;
  onAddMap: (matchId: string, scoreA: string, scoreB: string) => void;
  onSetResult: (matchId: string, winner: Team, scoreA: string, scoreB: string) => void;
  onDrawRepechage: () => void;
}

export default function BracketView({
  matches, repechageCandidates, repechageWinner,
  onAddMap, onSetResult, onDrawRepechage,
}: Props) {
  const r1a = matches.find((m) => m.id === "r1a")!;
  const r1b = matches.find((m) => m.id === "r1b")!;
  const r1c = matches.find((m) => m.id === "r1c")!;
  const s1  = matches.find((m) => m.id === "s1")!;
  const s2  = matches.find((m) => m.id === "s2")!;
  const f   = matches.find((m) => m.id === "f")!;

  const r1Done      = !!(r1a.winner && r1b.winner && r1c.winner);
  const needsDraw   = r1Done && !repechageWinner;
  const semisReady  = r1Done && !!repechageWinner;
  const finalReady  = !!(s1.winner && s2.winner);

  const r1Status  = r1Done ? "done" : "active";
  const s1Status  = !semisReady ? "locked" : (s1.winner && s2.winner) ? "done" : "active";
  const fStatus   = !finalReady ? "locked" : f.winner ? "done" : "active";

  return (
    <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: 36 }}>

      {/* ══ ROUND 1 ══ */}
      <RoundBlock
        number={1} title="Round 1" status={r1Status}
        subtitle="Melhor de 3 mapas (MD3) · Primeiros a vencer 2 mapas avançam"
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          <MatchCard match={r1a} label="Partida A" onAddMap={onAddMap} />
          <MatchCard match={r1b} label="Partida B" onAddMap={onAddMap} />
          <MatchCard match={r1c} label="Partida C" onAddMap={onAddMap} />
        </div>
      </RoundBlock>

      {/* ══ REPESCAGEM ══ */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, background: "rgba(124,58,205,0.15)",
            border: "1px solid rgba(124,58,205,0.3)", color: "#c084fc",
          }}>🎲</div>
          <div>
            <div className="round-title">Repescagem</div>
            <div className="round-subtitle">Sorteio entre os eliminados · 1 time retorna ao torneio</div>
          </div>
          {!r1Done && <span className="chip chip-gray" style={{ marginLeft: "auto" }}>Aguardando R1</span>}
          {repechageWinner && <span className="chip chip-green" style={{ marginLeft: "auto" }}>Sorteada</span>}
        </div>

        <div style={{ paddingLeft: 40 }}>
          {!r1Done && (
            <div className="panel" style={{ padding: "14px 18px", opacity: 0.4 }}>
              <p className="body-sm" style={{ fontSize: 12 }}>
                Disponível após todas as 3 partidas do Round 1 serem encerradas.
              </p>
            </div>
          )}
          {needsDraw && <RepechageDraw candidates={repechageCandidates} onDraw={onDrawRepechage} />}
          {repechageWinner && <RepechageResult winner={repechageWinner} candidates={repechageCandidates} />}
        </div>
      </div>

      {/* ══ SEMIFINAL ══ */}
      <RoundBlock
        number={2} title="Semifinal" status={s1Status}
        subtitle="3 classificados + 1 repescado · MD1 (partida única)"
        locked={!semisReady}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          <MatchCard match={s1} label="Semifinal 1" onSetResult={onSetResult} locked={!semisReady} />
          <MatchCard match={s2} label="Semifinal 2" onSetResult={onSetResult} locked={!semisReady} />
        </div>
      </RoundBlock>

      {/* ══ FINAL ══ */}
      <RoundBlock
        number={3} title="Grande Final" status={fStatus}
        subtitle="Decisão pelo título · MD1 (partida única)"
        locked={!finalReady}
        highlight
      >
        <MatchCard match={f} label="Final" onSetResult={onSetResult} locked={!finalReady} />
      </RoundBlock>

    </div>
  );
}

/* ── Round block ── */
function RoundBlock({ number, title, subtitle, status, locked, highlight, children }: {
  number: number; title: string; subtitle: string;
  status: "active" | "done" | "locked";
  locked?: boolean; highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ opacity: locked ? 0.45 : 1, transition: "opacity 0.4s" }}>
      <div className="round-header">
        <div className={`round-number ${status === "done" ? "done" : status === "active" ? "active" : "locked"}`}>
          {status === "done" ? "✓" : number}
        </div>
        <div className="round-info">
          <div className="round-title" style={{ color: highlight ? "var(--pink)" : undefined }}>{title}</div>
          <div className="round-subtitle">{subtitle}</div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          {status === "locked" && <span className="chip chip-gray">Bloqueado</span>}
          {status === "done"   && <span className="chip chip-green">Concluído</span>}
          {status === "active" && <span className="chip chip-pink">Ativo</span>}
        </div>
      </div>
      <div style={{ paddingLeft: 40 }}>{children}</div>
    </div>
  );
}

/* ── Repechage draw ── */
function RepechageDraw({ candidates, onDraw }: { candidates: Team[]; onDraw: () => void }) {
  const [spinning, setSpinning] = useState(false);

  const handleDraw = () => {
    if (spinning) return;
    setSpinning(true);
    setTimeout(() => { setSpinning(false); onDraw(); }, 1000);
  };

  return (
    <div className="repechage-zone" style={{ padding: "24px 24px 28px" }}>
      <div className="repechage-label">Repescagem</div>

      <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 180 }}>
          <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Sorteio da repescagem</p>
          <p className="body-sm" style={{ marginBottom: 18, fontSize: 12 }}>
            Um dos times eliminados no Round 1 retorna ao torneio. O sorteado vai para a <strong style={{ color: "var(--text-1)" }}>Semifinal 2</strong>.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
            {candidates.map((t) => (
              <div key={t.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 14px", borderRadius: 8,
                background: "rgba(124,58,205,0.07)", border: "1px solid rgba(124,58,205,0.18)",
              }}>
                <div style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: "rgba(192,132,252,0.5)", flexShrink: 0,
                }} />
                <span style={{ fontSize: 13, fontWeight: 500 }}>{t.name}</span>
                <span className="chip chip-gray" style={{ marginLeft: "auto", fontSize: 9 }}>Eliminado R1</span>
              </div>
            ))}
          </div>

          <button
            className="btn btn-repechage"
            onClick={handleDraw}
            disabled={spinning}
          >
            <span style={{ fontSize: 16, display: "inline-block", animation: spinning ? "spin-once 0.9s linear" : "none" }}>
              🎲
            </span>
            {spinning ? "Sorteando..." : "Sortear agora"}
          </button>
        </div>

        {/* Dice visual */}
        <div style={{
          width: 100, height: 100, borderRadius: 20, flexShrink: 0,
          background: "rgba(124,58,205,0.1)", border: "1px solid rgba(124,58,205,0.25)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 42,
          animation: spinning ? "spin-once 0.9s ease-in-out" : "none",
        }}>
          {spinning ? "🎰" : "🎲"}
        </div>
      </div>
    </div>
  );
}

/* ── Repechage result ── */
function RepechageResult({ winner, candidates }: { winner: Team; candidates: Team[] }) {
  return (
    <div className="repechage-zone" style={{ padding: "18px 24px" }}>
      <div className="repechage-label">Repescagem</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <div style={{
          flex: 1, minWidth: 160,
          background: "rgba(124,58,205,0.1)", border: "1px solid rgba(124,58,205,0.28)",
          borderRadius: 10, padding: "12px 16px",
        }}>
          <p className="eyebrow" style={{ color: "#c084fc", marginBottom: 5 }}>Time repescado</p>
          <p style={{ fontSize: 17, fontWeight: 800, color: "#e8d0ff" }}>{winner.name}</p>
          <p className="body-sm" style={{ fontSize: 11, marginTop: 3 }}>→ Semifinal 2</p>
        </div>
        <div style={{ flex: 1, minWidth: 160 }}>
          <p className="eyebrow" style={{ marginBottom: 8 }}>Eliminados definitivamente</p>
          {candidates.filter((t) => t.id !== winner.id).map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: "var(--text-3)" }}>✕</span>
              <span style={{ fontSize: 13, color: "var(--text-3)", textDecoration: "line-through" }}>{t.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

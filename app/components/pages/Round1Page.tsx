"use client";

import { Match } from "../../types/tournament";
import MatchCard from "../MatchCard";

interface Props {
  matches: Match[];
  onAddMap: (matchId: string, scoreA: string, scoreB: string) => void;
  canAdvance: boolean;
  onAdvance: () => void;
}

export default function Round1Page({ matches, onAddMap, canAdvance, onAdvance }: Props) {
  const r1a = matches.find((m) => m.id === "r1a")!;
  const r1b = matches.find((m) => m.id === "r1b")!;
  const r1c = matches.find((m) => m.id === "r1c")!;
  const done = [r1a, r1b, r1c].filter((m) => m.winner).length;

  return (
    <div className="container fade-up" style={{ paddingTop: 40, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, var(--pink), var(--purple))",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(224,57,154,0.35)",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </div>
          <div>
            <p className="eyebrow">Etapa 1 de 3</p>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>Round 1</h1>
          </div>
        </div>
        <p className="body-sm" style={{ maxWidth: 520 }}>
          Formato <strong style={{ color: "var(--text-1)" }}>MD3</strong> — melhor de 3 mapas.
          O primeiro time a vencer <strong style={{ color: "var(--pink)" }}>2 mapas</strong> avança para a próxima fase.
        </p>

        {/* Mini progress */}
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          {[r1a, r1b, r1c].map((m, i) => (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: m.winner ? "var(--green)" : m.maps.length > 0 ? "var(--pink)" : "rgba(255,255,255,0.12)",
                boxShadow: m.winner ? "0 0 8px rgba(52,211,153,0.5)" : m.maps.length > 0 ? "0 0 8px rgba(224,57,154,0.5)" : "none",
                transition: "all 0.3s",
              }} />
              <span style={{ fontSize: 11, color: m.winner ? "var(--green)" : "var(--text-3)" }}>
                Partida {String.fromCharCode(65 + i)}
              </span>
            </div>
          ))}
          <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text-3)" }}>
            {done}/3 concluídas
          </span>
        </div>
      </div>

      {/* Match cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginBottom: 48 }}>
        <MatchWithLabel match={r1a} label="Partida A" onAddMap={onAddMap} />
        <MatchWithLabel match={r1b} label="Partida B" onAddMap={onAddMap} />
        <MatchWithLabel match={r1c} label="Partida C" onAddMap={onAddMap} />
      </div>

      {/* Advance button */}
      <div style={{
        borderTop: "1px solid var(--border)", paddingTop: 32,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16,
      }}>
        <div>
          {canAdvance ? (
            <p style={{ fontSize: 13, color: "var(--green)", fontWeight: 600 }}>
              ✓ Todas as partidas concluídas — pronto para avançar
            </p>
          ) : (
            <p className="body-sm">
              Conclua as {3 - done} partida{3 - done !== 1 ? "s" : ""} restante{3 - done !== 1 ? "s" : ""} para avançar
            </p>
          )}
        </div>
        <button
          className="btn btn-primary"
          onClick={onAdvance}
          disabled={!canAdvance}
          style={{ fontSize: 14, padding: "12px 32px", gap: 10 }}
        >
          Avançar para Repescagem
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function MatchWithLabel({ match, label, onAddMap }: { match: Match; label: string; onAddMap: (id: string, a: string, b: string) => void }) {
  return (
    <div className="fade-up">
      <MatchCard match={match} label={label} onAddMap={onAddMap} />
    </div>
  );
}

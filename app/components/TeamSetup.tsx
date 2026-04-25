"use client";

import { useState } from "react";
import { Team } from "../types/tournament";

interface Props {
  teams: Team[];
  onAddTeam: (name: string) => void;
  onRemoveTeam: (id: string) => void;
  onGenerate: () => void;
}

const PLACEHOLDERS = ["Pink Panthers", "Violet Squad", "Rose Agents", "Neon Girls", "Sakura Force", "Star Reapers"];
const SEED_COLORS = ["#e0399a","#9b6fe0","#6e9de0","#6ed4a0","#e0c36e","#e0836e"];

export default function TeamSetup({ teams, onAddTeam, onRemoveTeam, onGenerate }: Props) {
  const [input, setInput] = useState("");
  const canAdd = teams.length < 6 && input.trim().length > 0;
  const canGenerate = teams.length === 6;

  const handleAdd = () => {
    if (!canAdd) return;
    onAddTeam(input);
    setInput("");
  };

  return (
    <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>

      {/* Left: input + list */}
      <div>
        <div className="panel" style={{ marginBottom: 16 }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Adicionar time</p>
            <p className="body-sm">Digite o nome e pressione Enter ou clique em Adicionar.</p>
          </div>

          <div style={{ padding: "16px 20px" }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input
                className="input"
                type="text"
                placeholder={teams.length < 6 ? `Ex: ${PLACEHOLDERS[teams.length]}` : "Limite atingido"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                maxLength={30}
                disabled={teams.length >= 6}
              />
              <button
                className="btn btn-primary"
                onClick={handleAdd}
                disabled={!canAdd}
                style={{ flexShrink: 0, padding: "0 18px" }}
              >
                Adicionar
              </button>
            </div>

            {/* Progress */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span className="text-faint" style={{ fontSize: 11 }}>Times adicionados</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: teams.length === 6 ? "var(--green)" : "var(--text-2)" }}>
                {teams.length} / 6
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(teams.length / 6) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Teams list */}
        {teams.length > 0 && (
          <div className="panel" style={{ marginBottom: 16 }}>
            <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="section-title">Times cadastrados</span>
              <span className="chip chip-gray">{teams.length} / 6</span>
            </div>
            <div>
              {teams.map((team, i) => (
                <div key={team.id} className="team-item fade-up" style={{ animationDelay: `${i * 0.04}s`, opacity: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      className="seed-badge"
                      style={{ background: `${SEED_COLORS[i]}18`, border: `1px solid ${SEED_COLORS[i]}30`, color: SEED_COLORS[i] }}
                    >
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{team.name}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveTeam(team.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-3)", fontSize: 18, lineHeight: 1, padding: "2px 6px", borderRadius: 6, transition: "color 0.15s" }}
                    onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--red)")}
                    onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--text-3)")}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {teams.length === 0 && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-3)", fontSize: 13 }}>
            Nenhum time adicionado ainda.
          </div>
        )}
      </div>

      {/* Right: info + generate */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Format card */}
        <div className="panel-pink" style={{ padding: "20px" }}>
          <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Formato do torneio</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { round: "Round 1", desc: "3 partidas · 6 times jogam, 3 vencem", icon: "⚡" },
              { round: "Repescagem", desc: "Sorteio entre os 3 eliminados · 1 volta", icon: "🎲" },
              { round: "Semifinal", desc: "3 vencedores + 1 repescado · 2 partidas", icon: "🔥" },
              { round: "Final", desc: "Os 2 finalistas decidem o campeão", icon: "🏆" },
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 7, background: "rgba(255,255,255,0.04)",
                  border: "1px solid var(--border)", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 13, flexShrink: 0,
                }}>
                  {r.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-1)" }}>{r.round}</div>
                  <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1 }}>{r.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Generate */}
        <button
          className="btn btn-primary"
          onClick={onGenerate}
          disabled={!canGenerate}
          style={{ width: "100%", padding: "13px 0", fontSize: 14, justifyContent: "center", borderRadius: 10 }}
        >
          {canGenerate ? "🎲  Sortear chaveamento" : `Adicione mais ${6 - teams.length} time${6 - teams.length !== 1 ? "s" : ""}`}
        </button>

        {canGenerate && (
          <p className="body-sm" style={{ textAlign: "center", fontSize: 11 }}>
            Os times serão embaralhados e as partidas do Round 1 definidas aleatoriamente.
          </p>
        )}
      </div>

      {/* Mobile: stacked */}
      <style>{`
        @media (max-width: 700px) {
          .fade-up[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

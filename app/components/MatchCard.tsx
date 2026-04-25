"use client";

import { useState } from "react";
import { Match, Team } from "../types/tournament";

interface Props {
  match: Match;
  label: string;
  /** MD3: add a single map result */
  onAddMap?: (matchId: string, scoreA: string, scoreB: string) => void;
  /** MD1: direct result */
  onSetResult?: (matchId: string, winner: Team, scoreA: string, scoreB: string) => void;
  locked?: boolean;
}

export default function MatchCard({ match, label, onAddMap, onSetResult, locked }: Props) {
  const isTBD      = !match.teamA || !match.teamB;
  const isSettled  = !!match.winner;
  const isMultiMap = match.format === "md3" || match.format === "md5";

  const cardClass = [
    "match-card",
    isSettled ? "settled" : "",
    (isTBD || locked) ? "tbd" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={cardClass} style={{ width: isMultiMap ? 260 : 230 }}>
      {/* Header */}
      <div className="match-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="section-title">{label}</span>
          {isMultiMap && <span className="chip chip-purple" style={{ fontSize: 9 }}>{match.format.toUpperCase()}</span>}
        </div>
        {isSettled  && <span className="chip chip-green">✓ Encerrado</span>}
        {!isSettled && !isTBD && !locked && <span className="chip chip-pink">Ao vivo</span>}
        {(isTBD || locked) && !isSettled && <span className="chip chip-gray">Aguardando</span>}
      </div>

      {/* Teams + win counter (MD3/MD5) or simple score (MD1) */}
      {isMultiMap ? (
        <Md3Teams match={match} />
      ) : (
        <Md1Teams match={match} />
      )}

      {/* Input form */}
      {!isSettled && !isTBD && !locked && (
        isMultiMap
          ? <Md3Form match={match} onAddMap={onAddMap!} />
          : <Md1Form match={match} onSetResult={onSetResult!} />
      )}
    </div>
  );
}

/* ── MD3/MD5: team display with win dots ── */
function Md3Teams({ match }: { match: Match }) {
  const maxWins = match.format === "md5" ? 3 : 2;

  const WinDots = ({ wins, side }: { wins: number; side: "A" | "B" }) => (
    <div style={{ display: "flex", gap: 4 }}>
      {Array.from({ length: maxWins }).map((_, i) => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%",
          background: i < wins
            ? (match.winner ? (match.winner.id === (side === "A" ? match.teamA?.id : match.teamB?.id) ? "var(--pink)" : "var(--text-3)") : "var(--pink)")
            : "rgba(255,255,255,0.1)",
          border: i < wins ? "none" : "1px solid rgba(255,255,255,0.12)",
          transition: "background 0.2s",
        }} />
      ))}
    </div>
  );

  const aWon = match.winner?.id === match.teamA?.id;
  const bWon = match.winner?.id === match.teamB?.id;

  return (
    <div>
      {/* Team A */}
      <div className={`team-slot${match.winner ? (aWon ? " is-winner" : " is-loser") : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          {aWon && <svg width="7" height="7"><circle cx="3.5" cy="3.5" r="3.5" fill="var(--pink)" /></svg>}
          <span className={`team-name${aWon ? " is-winner" : ""}`}>
            {match.teamA?.name ?? <em style={{ color: "var(--text-3)", fontStyle: "normal", fontSize: 12 }}>A definir</em>}
          </span>
        </div>
        <WinDots wins={match.winsA} side="A" />
      </div>

      {/* Team B */}
      <div className={`team-slot${match.winner ? (bWon ? " is-winner" : " is-loser") : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          {bWon && <svg width="7" height="7"><circle cx="3.5" cy="3.5" r="3.5" fill="var(--pink)" /></svg>}
          <span className={`team-name${bWon ? " is-winner" : ""}`}>
            {match.teamB?.name ?? <em style={{ color: "var(--text-3)", fontStyle: "normal", fontSize: 12 }}>A definir</em>}
          </span>
        </div>
        <WinDots wins={match.winsB} side="B" />
      </div>

      {/* Map results log */}
      {match.maps.length > 0 && (
        <div style={{ padding: "6px 12px 10px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
          {match.maps.map((mp, i) => {
            const aW = mp.winner === "A";
            return (
              <div key={i} style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr auto 1fr auto",
                alignItems: "center",
                gap: 6,
                padding: "4px 8px",
                borderRadius: 6,
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}>
                {/* Map label */}
                <span style={{ fontSize: 9, fontWeight: 600, color: "var(--text-3)", letterSpacing: "0.04em", minWidth: 26 }}>
                  M{i + 1}
                </span>

                {/* Score A */}
                <span style={{
                  fontSize: 13, fontWeight: 800, textAlign: "right",
                  color: aW ? "var(--pink)" : "rgba(255,255,255,0.25)",
                  textShadow: aW ? "0 0 10px rgba(224,57,154,0.5)" : "none",
                  transition: "color 0.2s",
                }}>
                  {mp.scoreA}
                </span>

                {/* Divider */}
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.15)", textAlign: "center", fontWeight: 300 }}>—</span>

                {/* Score B */}
                <span style={{
                  fontSize: 13, fontWeight: 800, textAlign: "left",
                  color: !aW ? "#a855f7" : "rgba(255,255,255,0.25)",
                  textShadow: !aW ? "0 0 10px rgba(168,85,247,0.5)" : "none",
                  transition: "color 0.2s",
                }}>
                  {mp.scoreB}
                </span>

                {/* Winner dot */}
                <div style={{
                  width: 5, height: 5, borderRadius: "50%", flexShrink: 0,
                  background: aW
                    ? "linear-gradient(135deg, var(--pink), #d946a8)"
                    : "linear-gradient(135deg, #a855f7, #7c3acd)",
                  boxShadow: aW ? "0 0 6px rgba(224,57,154,0.7)" : "0 0 6px rgba(168,85,247,0.7)",
                  justifySelf: "end",
                }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── MD1: team display with direct scores ── */
function Md1Teams({ match }: { match: Match }) {
  const aWon = match.winner?.id === match.teamA?.id;
  const bWon = match.winner?.id === match.teamB?.id;

  return (
    <div>
      <div className={`team-slot${match.winner ? (aWon ? " is-winner" : " is-loser") : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          {aWon && <svg width="7" height="7"><circle cx="3.5" cy="3.5" r="3.5" fill="var(--pink)" /></svg>}
          <span className={`team-name${aWon ? " is-winner" : ""}`}>
            {match.teamA?.name ?? <em style={{ color: "var(--text-3)", fontStyle: "normal", fontSize: 12 }}>A definir</em>}
          </span>
        </div>
        {match.winner && <span className={`team-score${aWon ? " is-winner" : ""}`}>{match.scoreA}</span>}
      </div>
      <div className={`team-slot${match.winner ? (bWon ? " is-winner" : " is-loser") : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          {bWon && <svg width="7" height="7"><circle cx="3.5" cy="3.5" r="3.5" fill="var(--pink)" /></svg>}
          <span className={`team-name${bWon ? " is-winner" : ""}`}>
            {match.teamB?.name ?? <em style={{ color: "var(--text-3)", fontStyle: "normal", fontSize: 12 }}>A definir</em>}
          </span>
        </div>
        {match.winner && <span className={`team-score${bWon ? " is-winner" : ""}`}>{match.scoreB}</span>}
      </div>
    </div>
  );
}

/* ── MD3/MD5 form: enter each map ── */
function Md3Form({ match, onAddMap }: { match: Match; onAddMap: (id: string, sA: string, sB: string) => void }) {
  const [sA, setSA] = useState("");
  const [sB, setSB] = useState("");
  const [err, setErr] = useState("");

  const needed = match.format === "md5" ? 3 : 2;
  const nextMap = match.maps.length + 1;
  const mapAvailable = match.winsA < needed && match.winsB < needed;

  if (!mapAvailable) return null;

  const confirm = () => {
    const a = parseInt(sA || "0"), b = parseInt(sB || "0");
    if (isNaN(a) || isNaN(b)) { setErr("Placar inválido"); return; }
    if (a === b)               { setErr("Não pode empatar"); return; }
    setErr("");
    setSA(""); setSB("");
    onAddMap(match.id, String(a), String(b));
  };

  return (
    <div className="match-score-form">
      <p style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 10, textAlign: "center" }}>
        Resultado do <strong style={{ color: "var(--text-2)" }}>Mapa {nextMap}</strong>
        {nextMap === needed * 2 - 1 && <span style={{ color: "var(--pink)", marginLeft: 4 }}>· Decisivo</span>}
      </p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginBottom: 4, maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.teamA?.name}
          </div>
          <input className="score-input" type="number" min={0} max={99} placeholder="0"
            value={sA} onChange={(e) => { setSA(e.target.value); setErr(""); }} />
        </div>
        <span style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 600, paddingTop: 18 }}>×</span>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginBottom: 4, maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.teamB?.name}
          </div>
          <input className="score-input" type="number" min={0} max={99} placeholder="0"
            value={sB} onChange={(e) => { setSB(e.target.value); setErr(""); }} />
        </div>
      </div>
      {err && <p style={{ fontSize: 11, color: "var(--red)", textAlign: "center", marginBottom: 8 }}>{err}</p>}
      <button className="btn btn-primary" style={{ width: "100%", fontSize: 12, padding: "9px 0" }} onClick={confirm}>
        Confirmar Mapa {nextMap}
      </button>
    </div>
  );
}

/* ── MD1 form: single result ── */
function Md1Form({ match, onSetResult }: { match: Match; onSetResult: (id: string, w: Team, sA: string, sB: string) => void }) {
  const [sA, setSA] = useState("");
  const [sB, setSB] = useState("");
  const [err, setErr] = useState("");

  const confirm = () => {
    if (!match.teamA || !match.teamB) return;
    const a = parseInt(sA || "0"), b = parseInt(sB || "0");
    if (isNaN(a) || isNaN(b)) { setErr("Placar inválido"); return; }
    if (a === b)               { setErr("Não pode empatar"); return; }
    setErr("");
    onSetResult(match.id, a > b ? match.teamA : match.teamB, String(a), String(b));
  };

  return (
    <div className="match-score-form">
      <p style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 10, textAlign: "center" }}>
        Resultado da partida
      </p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginBottom: 4, maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.teamA?.name}
          </div>
          <input className="score-input" type="number" min={0} max={99} placeholder="0"
            value={sA} onChange={(e) => { setSA(e.target.value); setErr(""); }} />
        </div>
        <span style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 600, paddingTop: 18 }}>×</span>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginBottom: 4, maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.teamB?.name}
          </div>
          <input className="score-input" type="number" min={0} max={99} placeholder="0"
            value={sB} onChange={(e) => { setSB(e.target.value); setErr(""); }} />
        </div>
      </div>
      {err && <p style={{ fontSize: 11, color: "var(--red)", textAlign: "center", marginBottom: 8 }}>{err}</p>}
      <button className="btn btn-primary" style={{ width: "100%", fontSize: 12, padding: "9px 0" }} onClick={confirm}>
        Confirmar resultado
      </button>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { Team, TournamentState } from "../types/tournament";
import { generateBracket, addMap, resolveMatch, applyRepechage, FIXED_TEAMS } from "../utils/bracket";
import Round1Page     from "./pages/Round1Page";
import RepechagemPage from "./pages/RepechagemPage";
import FinalPage      from "./pages/FinalPage";
import CampeaoPage    from "./pages/CampeaoPage";

const STORAGE_KEY = "vgt_state_v5";

export type AppPage = "round1" | "repechagem" | "final" | "campeao";

function makeDefault(): TournamentState {
  return {
    teams: FIXED_TEAMS,
    matches: generateBracket(FIXED_TEAMS),
    stage: "bracket",
    champion: null,
    repechageCandidates: [],
    repechageWinner: null,
  };
}

export default function TournamentApp() {
  const [state, setState]   = useState<TournamentState>(makeDefault);
  const [page, setPage]     = useState<AppPage>("round1");
  const [loaded, setLoaded] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { state: TournamentState; page: AppPage };
        setState(parsed.state);
        setPage(parsed.page);
      }
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, page }));
  }, [state, page, loaded]);

  const navigate = useCallback((to: AppPage) => {
    setTransitioning(true);
    setTimeout(() => { setPage(to); setTransitioning(false); }, 350);
  }, []);

  // ── MD3 / MD5 map result ──
  const addMapResult = useCallback((matchId: string, scoreA: string, scoreB: string) => {
    setState((prev) => {
      const updated = addMap(prev.matches, matchId, scoreA, scoreB);

      // Final MD5 ended → go to champion screen
      if (matchId === "f") {
        const finalMatch = updated.find((m) => m.id === "f")!;
        if (finalMatch.winner) {
          setTimeout(() => navigate("campeao"), 600);
          return { ...prev, matches: updated, stage: "champion", champion: finalMatch.winner };
        }
        return { ...prev, matches: updated };
      }

      const r1Done = ["r1a","r1b","r1c"].every((id) => updated.find((m) => m.id === id)?.winner);
      if (r1Done && prev.repechageCandidates.length === 0) {
        const candidates = ["r1a","r1b","r1c"]
          .map((id) => updated.find((m) => m.id === id)!.loser!)
          .filter(Boolean);
        return { ...prev, matches: updated, repechageCandidates: candidates };
      }
      return { ...prev, matches: updated };
    });
  }, [navigate]);

  // ── MD1 direct result ──
  const setMatchResult = useCallback((matchId: string, winner: Team, scoreA: string, scoreB: string) => {
    setState((prev) => {
      const updated = resolveMatch(prev.matches, matchId, winner, scoreA, scoreB);
      if (matchId === "f") {
        setTimeout(() => navigate("campeao"), 600);
        return { ...prev, matches: updated, stage: "champion", champion: winner };
      }
      return { ...prev, matches: updated };
    });
  }, [navigate]);

  // ── Repechage draw ──
  const confirmRepechage = useCallback((winner: Team) => {
    setState((prev) => ({
      ...prev,
      matches: applyRepechage(prev.matches, winner),
      repechageWinner: winner,
    }));
  }, []);

  const reset = useCallback(() => {
    setState(makeDefault());
    setPage("round1");
  }, []);

  if (!loaded) return null;

  const r1Done     = ["r1a","r1b","r1c"].every((id) => state.matches.find((m) => m.id === id)?.winner);
  const semisReady = !!state.repechageWinner;
  const s1         = state.matches.find((m) => m.id === "s1")!;
  const s2         = state.matches.find((m) => m.id === "s2")!;
  const semsDone   = !!(s1?.winner && s2?.winner);

  const pageSteps: AppPage[] = ["round1","repechagem","final","campeao"];
  const pageLabels: Record<AppPage, string> = {
    round1: "Round 1", repechagem: "Repescagem", final: "Final", campeao: "Campeão",
  };

  return (
    <div className="page-wrapper">
      {/* ── NAVBAR ── */}
      <nav style={{
        borderBottom: "1px solid var(--border)",
        background: "rgba(6,6,16,0.9)",
        backdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 52 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8, fontSize: 14,
              background: "linear-gradient(135deg, var(--pink), var(--purple))",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 2px 12px rgba(224,57,154,0.4)",
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
                <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
                <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em" }}>VALORANT</span>
            <span className="chip chip-pink" style={{ fontSize: 9 }}>Girls</span>
          </div>

          {/* Steps */}
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {pageSteps.filter(p => p !== "campeao").map((p, i) => {
              const isActive = page === p;
              const isDone   = pageSteps.indexOf(page) > pageSteps.indexOf(p) || (page === "campeao");
              return (
                <div key={p} style={{ display: "flex", alignItems: "center" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "4px 10px", borderRadius: 20,
                    background: isActive ? "rgba(224,57,154,0.12)" : "transparent",
                    border: isActive ? "1px solid rgba(224,57,154,0.25)" : "1px solid transparent",
                    transition: "all 0.2s",
                  }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 9, fontWeight: 700,
                      background: isDone ? "rgba(52,211,153,0.15)" : isActive ? "linear-gradient(135deg,var(--pink),var(--purple))" : "rgba(255,255,255,0.06)",
                      color: isDone ? "var(--green)" : isActive ? "#fff" : "var(--text-3)",
                      border: isDone ? "1px solid rgba(52,211,153,0.3)" : "none",
                      flexShrink: 0,
                    }}>
                      {isDone ? "✓" : i + 1}
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 500, color: isActive ? "var(--pink)" : isDone ? "var(--green)" : "var(--text-3)" }}>
                      {pageLabels[p]}
                    </span>
                  </div>
                  {i < 2 && <div style={{ width: 20, height: 1, background: "var(--border)" }} />}
                </div>
              );
            })}
          </div>

          <button className="btn btn-ghost-red" onClick={reset} style={{ fontSize: 11, padding: "5px 12px" }}>
            Resetar
          </button>
        </div>
      </nav>

      {/* ── PAGES ── */}
      <div style={{
        flex: 1,
        opacity: transitioning ? 0 : 1,
        transform: transitioning ? "translateY(8px)" : "translateY(0)",
        transition: "opacity 0.3s ease, transform 0.3s ease",
      }}>
        {page === "round1" && (
          <Round1Page
            matches={state.matches}
            onAddMap={addMapResult}
            canAdvance={r1Done}
            onAdvance={() => navigate("repechagem")}
          />
        )}
        {page === "repechagem" && (
          <RepechagemPage
            matches={state.matches}
            candidates={state.repechageCandidates}
            repechageWinner={state.repechageWinner}
            onConfirmRepechage={confirmRepechage}
            onAddMap={addMapResult}
            onSetResult={setMatchResult}
            semisReady={semisReady}
            canAdvance={semsDone}
            onAdvance={() => navigate("final")}
          />
        )}
        {page === "final" && (
          <FinalPage
            matches={state.matches}
            onAddMap={addMapResult}
            onSetResult={setMatchResult}
          />
        )}
        {page === "campeao" && state.champion && (
          <CampeaoPage champion={state.champion} onReset={reset} />
        )}
      </div>

      {page !== "campeao" && (
        <footer className="container" style={{ paddingBottom: 20, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
          <p style={{ fontSize: 11, color: "var(--text-3)" }}>Valorant Girls Tournament · 2025</p>
        </footer>
      )}
    </div>
  );
}

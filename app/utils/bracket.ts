import { Team, Match, MapResult } from "../types/tournament";

// ── Fixed teams & Round 1 matchups ──────────────────
export const FIXED_TEAMS: Team[] = [
  { id: "t1", name: "Divas Popconicas", seed: 1 },
  { id: "t2", name: "AKME",             seed: 2 },
  { id: "t3", name: "Sweet Cats",       seed: 3 },
  { id: "t4", name: "Time 3",           seed: 4 },
  { id: "t5", name: "Nebulosas",        seed: 5 },
  { id: "t6", name: "Cherry Bullet",    seed: 6 },
];

function emptyMatch(id: string, round: number, format: "md1" | "md3" | "md5", a: Team | null, b: Team | null): Match {
  return { id, round, format, teamA: a, teamB: b, maps: [], winsA: 0, winsB: 0, scoreA: "", scoreB: "", winner: null, loser: null };
}

/** Win threshold per format */
function winsNeeded(format: "md1" | "md3" | "md5"): number {
  return format === "md5" ? 3 : 2;
}

/**
 * Generates the full bracket.
 * Round 1: fixed MD3 matchups.
 * Semis: MD3. Final: MD5.
 */
export function generateBracket(teams: Team[] = FIXED_TEAMS): Match[] {
  const [t1, t2, t3, t4, t5, t6] = teams;
  return [
    emptyMatch("r1a", 1, "md3", t1, t2),  // Divas Popconicas vs AKME
    emptyMatch("r1b", 1, "md3", t3, t4),  // Sweet Cats vs Time 3
    emptyMatch("r1c", 1, "md3", t5, t6),  // Nebulosas vs Cherry Bullet
    emptyMatch("s1",  2, "md3", null, null),
    emptyMatch("s2",  2, "md3", null, null),
    emptyMatch("f",   3, "md5", null, null),
  ];
}

// ── MD3 / MD5: add a map result ──────────────────────
export function addMap(matches: Match[], matchId: string, scoreA: string, scoreB: string): Match[] {
  const updated = matches.map((m): Match => {
    if (m.id !== matchId || m.format === "md1") return m;
    if (m.winner) return m;

    const sa = parseInt(scoreA || "0");
    const sb = parseInt(scoreB || "0");
    const mapWinner: "A" | "B" = sa > sb ? "A" : "B";

    const newMap: MapResult = { scoreA: String(sa), scoreB: String(sb), winner: mapWinner };
    const newMaps  = [...m.maps, newMap];
    const wA       = newMaps.filter((mp) => mp.winner === "A").length;
    const wB       = newMaps.filter((mp) => mp.winner === "B").length;
    const needed   = winsNeeded(m.format);

    const matchWinner = wA === needed ? m.teamA! : wB === needed ? m.teamB! : null;
    const matchLoser  = wA === needed ? m.teamB! : wB === needed ? m.teamA! : null;

    return { ...m, maps: newMaps, winsA: wA, winsB: wB, winner: matchWinner, loser: matchLoser };
  });

  // When a semi finishes and both are done → populate final
  const s1 = updated.find((m) => m.id === "s1")!;
  const s2 = updated.find((m) => m.id === "s2")!;
  if ((matchId === "s1" || matchId === "s2") && s1.winner && s2.winner) {
    return updated.map((m) =>
      m.id === "f"
        ? { ...m, teamA: s1.winner!, teamB: s2.winner!, maps: [], winsA: 0, winsB: 0, winner: null, loser: null }
        : m
    );
  }

  return updated;
}

// ── After repechage: wire up semis ───────────────────
export function applyRepechage(matches: Match[], repTeam: Team): Match[] {
  const r1a = matches.find((m) => m.id === "r1a")!;
  const r1b = matches.find((m) => m.id === "r1b")!;
  const r1c = matches.find((m) => m.id === "r1c")!;
  return matches.map((m): Match => {
    if (m.id === "s1") return { ...m, teamA: r1a.winner!, teamB: r1b.winner! };
    if (m.id === "s2") return { ...m, teamA: r1c.winner!, teamB: repTeam };
    return m;
  });
}

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function resolveMatch(matches: Match[], matchId: string, winner: Team, scoreA: string, scoreB: string): Match[] {
  return matches.map((m): Match => {
    if (m.id !== matchId) return m;
    const loser = winner.id === m.teamA?.id ? m.teamB! : m.teamA!;
    return { ...m, winner, loser, scoreA, scoreB };
  });
}
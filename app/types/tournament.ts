export interface Team {
  id: string;
  name: string;
  seed: number;
}

/** Result of a single map within an MD3 match */
export interface MapResult {
  scoreA: string;
  scoreB: string;
  winner: "A" | "B";
}

export interface Match {
  id: string;
  round: number;
  format: "md1" | "md3" | "md5";
  teamA: Team | null;
  teamB: Team | null;
  /** Completed map results (MD3 only) */
  maps: MapResult[];
  /** Wins per team in MD3 */
  winsA: number;
  winsB: number;
  /** MD1: direct score */
  scoreA: string;
  scoreB: string;
  winner: Team | null;
  loser: Team | null;
}

export type TournamentStage = "setup" | "bracket" | "champion";

export interface TournamentState {
  teams: Team[];
  matches: Match[];
  stage: TournamentStage;
  champion: Team | null;
  repechageCandidates: Team[];
  repechageWinner: Team | null;
}

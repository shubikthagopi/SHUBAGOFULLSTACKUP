export type TeamSide = 'A' | 'B';

export interface Player {
  id: string;
  name: string;
}

export interface BatterStats {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissal?: DismissalType;
}

export interface BowlerStats {
  balls: number; // legal balls bowled
  runsConceded: number; // includes wides/no-balls
  wickets: number;
}

export type ExtraType = 'WD' | 'NB' | 'B' | 'LB';

export type DismissalType = 'BOWLED' | 'LBW' | 'CAUGHT' | 'RUN_OUT' | 'STUMPED' | 'HIT_WICKET' | 'OTHER';

export interface OverLogEntry {
  notation: string; // e.g., "1", "4", "W", "WD", "NB", "B1", "LB2"
  legal: boolean;
}

export interface TeamState {
  name: string;
  players: Player[];
  batterStatsById: Record<string, BatterStats>;
  bowlerStatsById: Record<string, BowlerStats>;
}

export interface InningsState {
  battingSide: TeamSide;
  bowlingSide: TeamSide;
  strikerId: string | null;
  nonStrikerId: string | null;
  currentBowlerId: string | null;
  totalRuns: number;
  wickets: number;
  overNumber: number; // completed overs
  legalBallsInCurrentOver: number; // 0..5
  currentOverLog: OverLogEntry[];
  maxOvers?: number; // optional limit
}

export interface MatchState {
  teamA: TeamState;
  teamB: TeamState;
  innings: InningsState | null;
  matchConfigured: boolean;
}

export interface UndoSnapshot {
  state: MatchState;
}

export interface StoreState extends MatchState {
  undoStack: UndoSnapshot[];
  // Actions
  resetAll: () => void;
  initializeMatch: (params: {
    teamAName: string;
    teamBName: string;
    teamAPlayers: string[];
    teamBPlayers: string[];
    battingFirst: TeamSide;
    maxOvers?: number;
  }) => void;
  setStriker: (playerId: string) => void;
  setNonStriker: (playerId: string) => void;
  setBowler: (playerId: string) => void;
  swapStrike: () => void;
  recordRun: (runs: number) => void;
  recordExtra: (type: ExtraType, runs?: number) => void; // runs for B/LB, additional for NB/WD already +1 by rule
  recordWicket: (dismissal?: DismissalType) => void;
  endOver: () => void;
  undoLast: () => void;
}

export function formatOvers(balls: number): string {
  const overs = Math.floor(balls / 6);
  const ballsPart = balls % 6;
  return `${overs}.${ballsPart}`;
}

export function formatBowlerOvers(balls: number): string {
  return formatOvers(balls);
}
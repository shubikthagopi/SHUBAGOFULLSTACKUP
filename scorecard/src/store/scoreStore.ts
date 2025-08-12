import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StoreState, TeamState, BatterStats, BowlerStats, MatchState, TeamSide, ExtraType, DismissalType, OverLogEntry } from '../types';

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function createEmptyTeam(name: string): TeamState {
  return {
    name,
    players: [],
    batterStatsById: {},
    bowlerStatsById: {},
  };
}

const initialState: MatchState = {
  teamA: createEmptyTeam('Team A'),
  teamB: createEmptyTeam('Team B'),
  innings: null,
  matchConfigured: false,
};

export const useScoreStore = create<StoreState>()(
  persist<StoreState>(
    (set, get) => ({
      ...initialState,
      undoStack: [],

      resetAll: () => set(() => ({...deepClone(initialState), undoStack: []})),

      initializeMatch: ({ teamAName, teamBName, teamAPlayers, teamBPlayers, battingFirst, maxOvers }: {
        teamAName: string;
        teamBName: string;
        teamAPlayers: string[];
        teamBPlayers: string[];
        battingFirst: TeamSide;
        maxOvers?: number;
      }) => {
        const buildPlayers = (names: string[], side: TeamSide) => names.map((name, index) => ({ id: `${side}-${index+1}`, name: name.trim() })).filter(p => p.name.length > 0);

        const teamAPlayersObjs = buildPlayers(teamAPlayers, 'A');
        const teamBPlayersObjs = buildPlayers(teamBPlayers, 'B');

        const teamA: TeamState = createEmptyTeam(teamAName || 'Team A');
        const teamB: TeamState = createEmptyTeam(teamBName || 'Team B');
        teamA.players = teamAPlayersObjs;
        teamB.players = teamBPlayersObjs;

        for (const p of teamA.players) {
          teamA.batterStatsById[p.id] = { runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false } as BatterStats;
          teamA.bowlerStatsById[p.id] = { balls: 0, runsConceded: 0, wickets: 0 } as BowlerStats;
        }
        for (const p of teamB.players) {
          teamB.batterStatsById[p.id] = { runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false } as BatterStats;
          teamB.bowlerStatsById[p.id] = { balls: 0, runsConceded: 0, wickets: 0 } as BowlerStats;
        }

        const bowlingSide: TeamSide = battingFirst === 'A' ? 'B' : 'A';

        const strikerId = (battingFirst === 'A' ? teamA.players[0]?.id : teamB.players[0]?.id) || null;
        const nonStrikerId = (battingFirst === 'A' ? teamA.players[1]?.id : teamB.players[1]?.id) || null;
        const currentBowlerId = (bowlingSide === 'A' ? teamA.players[0]?.id : teamB.players[0]?.id) || null;

        const innings = {
          battingSide: battingFirst,
          bowlingSide,
          strikerId,
          nonStrikerId,
          currentBowlerId,
          totalRuns: 0,
          wickets: 0,
          overNumber: 0,
          legalBallsInCurrentOver: 0,
          currentOverLog: [] as OverLogEntry[],
          maxOvers,
        };

        set(() => ({
          teamA,
          teamB,
          innings,
          matchConfigured: true,
          undoStack: [],
        }));
      },

      setStriker: (playerId: string) => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        return { innings: { ...state.innings, strikerId: playerId } } as any;
      }),

      setNonStriker: (playerId: string) => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        return { innings: { ...state.innings, nonStrikerId: playerId } } as any;
      }),

      setBowler: (playerId: string) => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        return { innings: { ...state.innings, currentBowlerId: playerId } } as any;
      }),

      swapStrike: () => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        const { strikerId, nonStrikerId } = state.innings;
        return { innings: { ...state.innings, strikerId: nonStrikerId, nonStrikerId: strikerId } } as any;
      }),

      recordRun: (runs: number) => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        const s = deepClone(state);
        s.undoStack.push({ state: deepClone({ teamA: s.teamA, teamB: s.teamB, innings: s.innings, matchConfigured: s.matchConfigured }) });

        const innings = s.innings!;
        const battingTeam = innings.battingSide === 'A' ? s.teamA : s.teamB;
        const bowlingTeam = innings.bowlingSide === 'A' ? s.teamA : s.teamB;

        const strikerId = innings.strikerId;
        const bowlerId = innings.currentBowlerId;
        if (!strikerId || !bowlerId) return s as any;

        const bat = battingTeam.batterStatsById[strikerId];
        bat.runs += runs;
        bat.balls += 1;
        if (runs === 4) bat.fours += 1;
        if (runs === 6) bat.sixes += 1;

        const bowl = bowlingTeam.bowlerStatsById[bowlerId];
        bowl.runsConceded += runs;
        bowl.balls += 1;

        innings.totalRuns += runs;
        innings.legalBallsInCurrentOver += 1;
        const notation = `${runs}`;
        const entry: OverLogEntry = { notation, legal: true };
        innings.currentOverLog.push(entry);

        if (runs % 2 === 1) {
          const tmp = innings.strikerId;
          innings.strikerId = innings.nonStrikerId;
          innings.nonStrikerId = tmp;
        }

        if (innings.legalBallsInCurrentOver >= 6) {
          innings.overNumber += 1;
          innings.legalBallsInCurrentOver = 0;
          innings.currentOverLog = [];
          const tmp = innings.strikerId;
          innings.strikerId = innings.nonStrikerId;
          innings.nonStrikerId = tmp;
        }

        return s as any;
      }),

      recordExtra: (type: ExtraType, runs: number = 1) => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        const s = deepClone(state);
        s.undoStack.push({ state: deepClone({ teamA: s.teamA, teamB: s.teamB, innings: s.innings, matchConfigured: s.matchConfigured }) });

        const innings = s.innings!;
        const battingTeam = innings.battingSide === 'A' ? s.teamA : s.teamB;
        const bowlingTeam = innings.bowlingSide === 'A' ? s.teamA : s.teamB;
        const strikerId = innings.strikerId;
        const bowlerId = innings.currentBowlerId;
        if (!bowlerId) return s as any;

        if (type === 'WD' || type === 'NB') {
          const totalRunsAdded = 1 + Math.max(0, runs);
          innings.totalRuns += totalRunsAdded;
          const bowl = bowlingTeam.bowlerStatsById[bowlerId];
          bowl.runsConceded += totalRunsAdded;
          innings.currentOverLog.push({ notation: type + (runs ? `${runs}` : ''), legal: false });
          if (type === 'NB' && runs % 2 === 1 && strikerId) {
            const tmp = innings.strikerId;
            innings.strikerId = innings.nonStrikerId;
            innings.nonStrikerId = tmp;
            const bat = battingTeam.batterStatsById[strikerId];
            bat.runs += runs;
            if (runs === 4) bat.fours += 1;
            if (runs === 6) bat.sixes += 1;
          }
        } else if (type === 'B' || type === 'LB') {
          if (!strikerId) return s as any;
          innings.totalRuns += runs;
          innings.legalBallsInCurrentOver += 1;

          const bowl = bowlingTeam.bowlerStatsById[bowlerId];
          bowl.runsConceded += runs;
          bowl.balls += 1;

          innings.currentOverLog.push({ notation: `${type}${runs}`, legal: true });

          if (runs % 2 === 1) {
            const tmp = innings.strikerId;
            innings.strikerId = innings.nonStrikerId;
            innings.nonStrikerId = tmp;
          }

          if (innings.legalBallsInCurrentOver >= 6) {
            innings.overNumber += 1;
            innings.legalBallsInCurrentOver = 0;
            innings.currentOverLog = [];
            const tmp2 = innings.strikerId;
            innings.strikerId = innings.nonStrikerId;
            innings.nonStrikerId = tmp2;
          }
        }

        return s as any;
      }),

      recordWicket: (dismissal: DismissalType = 'OTHER') => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        const s = deepClone(state);
        s.undoStack.push({ state: deepClone({ teamA: s.teamA, teamB: s.teamB, innings: s.innings, matchConfigured: s.matchConfigured }) });

        const innings = s.innings!;
        const battingTeam = innings.battingSide === 'A' ? s.teamA : s.teamB;
        const bowlingTeam = innings.bowlingSide === 'A' ? s.teamA : s.teamB;

        const strikerId = innings.strikerId;
        const bowlerId = innings.currentBowlerId;
        if (!strikerId || !bowlerId) return s as any;

        const bat = battingTeam.batterStatsById[strikerId];
        const bowl = bowlingTeam.bowlerStatsById[bowlerId];

        bat.balls += 1;
        bat.isOut = true;
        bat.dismissal = dismissal;

        bowl.balls += 1;
        bowl.wickets += 1;

        innings.wickets += 1;
        innings.legalBallsInCurrentOver += 1;
        innings.currentOverLog.push({ notation: 'W', legal: true });

        if (innings.legalBallsInCurrentOver >= 6) {
          innings.overNumber += 1;
          innings.legalBallsInCurrentOver = 0;
          innings.currentOverLog = [];
          const tmp = innings.strikerId;
          innings.strikerId = innings.nonStrikerId;
          innings.nonStrikerId = tmp;
        }

        return s as any;
      }),

      endOver: () => set((state: StoreState) => {
        if (!state.innings) return {} as any;
        const s = deepClone(state);
        s.undoStack.push({ state: deepClone({ teamA: s.teamA, teamB: s.teamB, innings: s.innings, matchConfigured: s.matchConfigured }) });
        const innings = s.innings!;
        innings.overNumber += 1;
        innings.legalBallsInCurrentOver = 0;
        innings.currentOverLog = [];
        const tmp = innings.strikerId;
        innings.strikerId = innings.nonStrikerId;
        innings.nonStrikerId = tmp;
        return s as any;
      }),

      undoLast: () => set((state: StoreState) => {
        const stack = [...state.undoStack];
        const last = stack.pop();
        if (!last) return {} as any;
        const restored = deepClone(last.state);
        return {
          ...restored,
          undoStack: stack,
        } as any;
      }),
    }),
    {
      name: 'scorecard-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
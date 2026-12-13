export type Team = { name: string; shortName: string; score: number; fouls: number; timeouts: number };
export type MatchState = {
  eventName: string;
  matchNumber: string;
  period: string;
  status: 'PRE-GAME' | 'LIVE' | 'FINAL';
  home: Team;
  away: Team;
  matchClockMs: number;
  shotClockMs: number;
  clockRunning: boolean;
  shotClockRunning: boolean;
  clockUpdatedAt: number;
  shotClockUpdatedAt: number;
  possession: 'home' | 'away' | null;
};

export const initialMatch: MatchState = {
  eventName: 'HATTRICK 3X3',
  matchNumber: 'GAME 01',
  period: '1ST',
  status: 'PRE-GAME',
  home: { name: 'HOME TEAM', shortName: 'HOME', score: 0, fouls: 0, timeouts: 0 },
  away: { name: 'AWAY TEAM', shortName: 'AWAY', score: 0, fouls: 0, timeouts: 0 },
  matchClockMs: 10 * 60 * 1000,
  shotClockMs: 12 * 1000,
  clockRunning: false,
  shotClockRunning: false,
  clockUpdatedAt: Date.now(),
  shotClockUpdatedAt: Date.now(),
  possession: null,
};

export function remainingMs(base: number, running: boolean, updatedAt: number, now = Date.now()) {
  return Math.max(0, base - (running ? now - updatedAt : 0));
}

export function formatClock(ms: number) {
  const safe = Math.max(0, Math.ceil(ms / 100));
  const minutes = Math.floor(safe / 600);
  const seconds = Math.floor((safe % 600) / 10);
  const tenths = safe % 10;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}${tenths ? `.${tenths}` : ''}`;
}

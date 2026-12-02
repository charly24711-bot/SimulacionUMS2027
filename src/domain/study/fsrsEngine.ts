export type FsrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface FsrsCardState {
  cardId: string;
  stabilityDays: number;
  difficulty: number;
  reps: number;
  lapses: number;
  dueAtIso: string;
  source: 'curriculum' | 'simulation_error';
}

export type FsrsDeckState = Record<string, FsrsCardState>;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function createDefaultCardState(
  cardId: string,
  now: Date = new Date(),
  source: 'curriculum' | 'simulation_error' = 'curriculum',
): FsrsCardState {
  return {
    cardId,
    stabilityDays: 0,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    dueAtIso: now.toISOString(),
    source,
  };
}

/**
 * Simplified deterministic FSRS-inspired scheduler.
 */
export function scheduleCard(
  state: FsrsCardState,
  rating: FsrsRating,
  now: Date = new Date(),
): FsrsCardState {
  let { stabilityDays, difficulty, reps, lapses } = state;

  if (rating === 'again') {
    lapses += 1;
    reps = 0;
    stabilityDays = 0.01; // ~15 minutes
    difficulty = Math.min(10, Number((difficulty + 0.8).toFixed(2)));
  } else {
    reps += 1;
    const base = stabilityDays <= 0.1 ? 1 : stabilityDays;
    if (rating === 'hard') {
      stabilityDays = Number((base * 1.35).toFixed(2));
      difficulty = Math.min(10, Number((difficulty + 0.25).toFixed(2)));
    } else if (rating === 'good') {
      stabilityDays = Number((base * (reps === 1 ? 2.2 : 2.5)).toFixed(2));
      difficulty = Math.max(1, Number((difficulty - 0.1).toFixed(2)));
    } else {
      stabilityDays = Number((base * 3.6).toFixed(2));
      difficulty = Math.max(1, Number((difficulty - 0.35).toFixed(2)));
    }
  }

  const nextDue = new Date(now.getTime() + stabilityDays * MS_PER_DAY);
  return {
    ...state,
    stabilityDays,
    difficulty,
    reps,
    lapses,
    dueAtIso: nextDue.toISOString(),
  };
}

/**
 * Automatically injects or resets flashcards linked to mistakes made in Sala Roja / MARCH
 * so they appear immediately as priority review items.
 */
export function enqueueSimulationErrorCards(
  deck: FsrsDeckState,
  cardIds: string[],
  now: Date = new Date(),
): FsrsDeckState {
  const next: FsrsDeckState = { ...deck };
  for (const id of cardIds) {
    const existing = next[id];
    next[id] = existing
      ? {
          ...existing,
          dueAtIso: now.toISOString(),
          lapses: existing.lapses + 1,
          source: 'simulation_error',
        }
      : createDefaultCardState(id, now, 'simulation_error');
  }
  return next;
}

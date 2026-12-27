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

/**
 * Normalizes a student document ID (cedula) so "4.521.890" and "4521890" map to the same key.
 */
export function normalizeCedula(raw: string): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 32);
}

/**
 * Deterministically merges two FSRS decks for the same student (e.g. kiosk + mobile).
 * Prefers the card record with more review activity (reps + lapses); on ties, preserves
 * simulation_error priority or the later dueAtIso timestamp.
 */
export function mergeFsrsDecks(
  local: FsrsDeckState,
  remote: FsrsDeckState,
): FsrsDeckState {
  const merged: FsrsDeckState = { ...remote };
  for (const [cardId, localCard] of Object.entries(local)) {
    const remoteCard = merged[cardId];
    if (!remoteCard) {
      merged[cardId] = localCard;
      continue;
    }
    const localActivity = (localCard.reps || 0) + (localCard.lapses || 0);
    const remoteActivity = (remoteCard.reps || 0) + (remoteCard.lapses || 0);
    if (localActivity > remoteActivity) {
      merged[cardId] = localCard;
    } else if (localActivity === remoteActivity) {
      if (localCard.source === 'simulation_error' && remoteCard.source !== 'simulation_error') {
        merged[cardId] = localCard;
      } else if (
        remoteCard.source !== 'simulation_error' &&
        localCard.dueAtIso > remoteCard.dueAtIso
      ) {
        merged[cardId] = localCard;
      }
    }
  }
  return merged;
}

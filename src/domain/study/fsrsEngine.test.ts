import { describe, expect, it } from 'vitest';
import {
  createDefaultCardState,
  enqueueSimulationErrorCards,
  mergeFsrsDecks,
  normalizeCedula,
  scheduleCard,
  type FsrsDeckState,
} from './fsrsEngine';

describe('FSRS engine and closed-loop sync helpers', () => {
  it('normalizes student cedula formats consistently', () => {
    expect(normalizeCedula(' 4.521.890 ')).toBe('4521890');
    expect(normalizeCedula('4521-890')).toBe('4521890');
    expect(normalizeCedula('ci-12.345a')).toBe('CI12345A');
    expect(normalizeCedula('   ')).toBe('');
  });

  it('merges kiosk error cards and mobile reviews without data loss', () => {
    const t1 = new Date('2026-12-27T10:00:00.000Z');
    const t2 = new Date('2026-12-27T12:00:00.000Z');

    const kioskDeck: FsrsDeckState = enqueueSimulationErrorCards(
      {},
      ['fc-hemorragia-torniquete', 'fc-ofidismo-paraguay'],
      t1,
    );

    const reviewedCard = scheduleCard(
      createDefaultCardState('fc-rcp-calidad', t1, 'curriculum'),
      'good',
      t2,
    );
    const mobileDeck: FsrsDeckState = {
      'fc-rcp-calidad': reviewedCard,
      'fc-hemorragia-torniquete': createDefaultCardState(
        'fc-hemorragia-torniquete',
        t1,
        'curriculum',
      ),
    };

    const merged = mergeFsrsDecks(mobileDeck, kioskDeck);
    expect(Object.keys(merged).sort()).toEqual([
      'fc-hemorragia-torniquete',
      'fc-ofidismo-paraguay',
      'fc-rcp-calidad',
    ]);
    // Preserves simulation_error priority when activity ties
    expect(merged['fc-hemorragia-torniquete'].source).toBe('simulation_error');
    // Keeps reviewed card from mobile
    expect(merged['fc-rcp-calidad'].reps).toBe(1);
    expect(merged['fc-rcp-calidad'].stabilityDays).toBeGreaterThan(1);
  });

  it('prefers card with higher review activity when merging conflicting states', () => {
    const t1 = new Date('2026-12-27T10:00:00.000Z');
    const base = createDefaultCardState('fc-triage-start', t1, 'simulation_error');
    const progressed = scheduleCard(scheduleCard(base, 'good', t1), 'easy', t1);

    const merged = mergeFsrsDecks(
      { 'fc-triage-start': progressed },
      { 'fc-triage-start': base },
    );
    expect(merged['fc-triage-start'].reps).toBe(2);
    expect(merged['fc-triage-start'].stabilityDays).toBe(progressed.stabilityDays);
  });
});

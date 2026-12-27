import { describe, expect, it } from 'vitest';
import {
  MED303_CASES,
  MED303_EXAM_QUESTIONS,
  MED303_FLASHCARDS,
  MED303_THEORY_UNITS,
} from './med303Content';

const ALL_UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

describe('MED303 curricular completeness and regional ASIS coverage (Units 1 to 11)', () => {
  it('covers all 11 official syllabus units in theory summaries', () => {
    const units = MED303_THEORY_UNITS.map((u) => u.unitNumber).sort((a, b) => a - b);
    expect(units).toEqual(ALL_UNITS);
    for (const unit of MED303_THEORY_UNITS) {
      expect(unit.topics.length).toBeGreaterThan(0);
      expect(unit.keyPearls.length).toBeGreaterThan(0);
    }
  });

  it('covers all 11 units in clinical cases with unique IDs and valid flashcard links', () => {
    const unitsCovered = new Set(MED303_CASES.map((c) => c.unitNumber));
    expect([...unitsCovered].sort((a, b) => a - b)).toEqual(ALL_UNITS);
    expect(MED303_CASES.length).toBeGreaterThanOrEqual(20);

    const caseIds = new Set(MED303_CASES.map((c) => c.id));
    expect(caseIds.size).toBe(MED303_CASES.length);

    const flashcardIds = new Set(MED303_FLASHCARDS.map((f) => f.id));
    for (const item of MED303_CASES) {
      expect(item.options.length).toBeGreaterThanOrEqual(4);
      expect(item.correctIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctIndex).toBeLessThan(item.options.length);
      expect(flashcardIds.has(item.flashcardId)).toBe(true);
    }
  });

  it('covers all 11 units and critical MED303 + Paraguay ASIS subtopics in FSRS flashcards', () => {
    const unitsCovered = new Set(MED303_FLASHCARDS.map((f) => f.unitNumber));
    expect([...unitsCovered].sort((a, b) => a - b)).toEqual(ALL_UNITS);
    expect(MED303_FLASHCARDS.length).toBeGreaterThanOrEqual(30);

    const cardIds = new Set(MED303_FLASHCARDS.map((f) => f.id));
    expect(cardIds.size).toBe(MED303_FLASHCARDS.length);

    const requiredCriticalCards = [
      'fc-triage-start',
      'fc-reconocimiento-muerte',
      'fc-energia-cinetica',
      'fc-seguridad-escena',
      'fc-ovace-adulto',
      'fc-hemorragia-torniquete',
      'fc-rcp-calidad',
      'fc-taponamiento-beck',
      'fc-hemotorax-volet',
      'fc-tec-glasgow',
      'fc-trauma-ocular-evisceracion',
      'fc-wallace-grados',
      'fc-quemaduras-especiales',
      'fc-ofidismo-paraguay',
      'fc-toxicos-corrosivos',
      'fc-apgar',
      'fc-trauma-embarazo',
      'fc-cervical-trauma',
    ];
    for (const id of requiredCriticalCards) {
      expect(cardIds.has(id)).toBe(true);
    }
  });

  it('covers all 11 units in exam questions with unique IDs and valid answer indices', () => {
    const unitsCovered = new Set(MED303_EXAM_QUESTIONS.map((q) => q.unitNumber));
    expect([...unitsCovered].sort((a, b) => a - b)).toEqual(ALL_UNITS);
    expect(MED303_EXAM_QUESTIONS.length).toBeGreaterThanOrEqual(20);

    const questionIds = new Set(MED303_EXAM_QUESTIONS.map((q) => q.id));
    expect(questionIds.size).toBe(MED303_EXAM_QUESTIONS.length);

    for (const q of MED303_EXAM_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(10);
    }
  });
});

import { describe, expect, it } from 'vitest';
import type { FindingSpec } from './findingRecognition';
import {
  FALSE_POSITIVE_PENALTY,
  MAX_FALSE_POSITIVE_PENALTY,
  getRevealedFindings,
  isRevealed,
  scoreFindings,
  toFindingLevel,
} from './findingRecognition';

const FINDINGS: FindingSpec[] = [
  { id: 'f-no-camina', label: 'No puede caminar', triggerQuestionIds: ['q-caminar'], isKey: true },
  { id: 'f-disnea', label: 'Falta de aire intensa', triggerQuestionIds: ['q-disnea'], isKey: true },
  { id: 'f-silencio', label: 'Murmullo abolido en hemitórax derecho', triggerQuestionIds: ['q-examen'], isKey: true },
  { id: 'f-alergias', label: 'Sin alergias conocidas', triggerQuestionIds: ['q-alergias'], isKey: false },
];

const TODAS = ['q-caminar', 'q-disnea', 'q-examen', 'q-alergias'];

describe('isRevealed', () => {
  it('un hallazgo se revela con cualquiera de sus preguntas disparadoras', () => {
    const f = FINDINGS[0];
    expect(isRevealed(f, ['q-caminar'])).toBe(true);
    expect(isRevealed(f, ['q-otra'])).toBe(false);
  });

  it('sin disparadores está siempre disponible', () => {
    const f: FindingSpec = { id: 'f-x', label: 'X', triggerQuestionIds: [], isKey: false };
    expect(isRevealed(f, [])).toBe(true);
  });
});

describe('scoreFindings', () => {
  it('preguntar todo y marcar todos los clave da puntaje perfecto', () => {
    const r = scoreFindings(FINDINGS, TODAS, ['f-no-camina', 'f-disnea', 'f-silencio']);

    expect(r.keyTotal).toBe(3);
    expect(r.keyMarked).toBe(3);
    expect(r.recallPercent).toBe(100);
    expect(r.score).toBe(100);
    expect(r.level).toBe('destacado');
    expect(r.falsePositives).toHaveLength(0);
    expect(r.precisionPercent).toBe(100);
  });

  it('preguntar todo y no marcar nada da 0', () => {
    const r = scoreFindings(FINDINGS, TODAS, []);

    expect(r.keyMarked).toBe(0);
    expect(r.recallPercent).toBe(0);
    expect(r.score).toBe(0);
    expect(r.level).toBe('insuficiente');
    expect(r.feedback.join(' ')).toMatch(/Reconoció 0 de 3/);
  });

  it('no preguntar nada impide reclamar reconocimiento', () => {
    const r = scoreFindings(FINDINGS, [], []);

    expect(r.revealedTotal).toBe(0);
    expect(r.recallPercent).toBe(0);
    expect(r.score).toBe(0);
  });

  it('marcar un hallazgo no revelado es falso positivo y resta', () => {
    const r = scoreFindings(FINDINGS, ['q-caminar'], ['f-no-camina', 'f-silencio']);

    expect(r.keyMarked).toBe(1);
    expect(r.recallPercent).toBe(33);
    expect(r.falsePositives).toEqual(['Murmullo abolido en hemitórax derecho']);
    expect(r.score).toBe(33 - FALSE_POSITIVE_PENALTY);
  });

  it('la penalidad por falsos positivos tiene techo', () => {
    const marked = ['f-alergias', 'f-silencio', 'f-disnea', 'f-no-camina'];
    // Solo q-alergias fue preguntada: los otros tres clave no están revelados.
    const r = scoreFindings(FINDINGS, ['q-alergias'], marked);

    expect(r.keyMarked).toBe(0);
    expect(r.score).toBe(0);
    expect(r.falsePositives.length).toBe(3);
  });

  it('marcar un hallazgo secundario legítimo no afecta la recuperación', () => {
    const r = scoreFindings(FINDINGS, TODAS, ['f-alergias']);

    expect(r.keyMarked).toBe(0);
    expect(r.recallPercent).toBe(0);
    expect(r.precisionPercent).toBe(100);
    expect(r.falsePositives).toHaveLength(0);
  });

  it('la precisión baja cuando se marca de más', () => {
    const r = scoreFindings(FINDINGS, TODAS, ['f-no-camina', 'f-disnea', 'f-inventado']);

    expect(r.keyMarked).toBe(2);
    expect(r.falsePositives).toEqual(['f-inventado']);
    expect(r.precisionPercent).toBe(67);
  });

  it('un caso sin hallazgos clave no se penaliza', () => {
    const sinClave: FindingSpec[] = [{ id: 'a', label: 'A', triggerQuestionIds: [], isKey: false }];
    const r = scoreFindings(sinClave, [], []);

    expect(r.keyTotal).toBe(0);
    expect(r.recallPercent).toBe(100);
    expect(r.score).toBe(100);
  });
});

describe('getRevealedFindings', () => {
  it('solo devuelve los hallazgos que el paciente reveló', () => {
    const revelados = getRevealedFindings(FINDINGS, ['q-caminar', 'q-alergias']);

    expect(revelados.map((f) => f.id)).toEqual(['f-no-camina', 'f-alergias']);
  });
});

describe('toFindingLevel', () => {
  it('respeta los umbrales', () => {
    expect(toFindingLevel(59)).toBe('insuficiente');
    expect(toFindingLevel(60)).toBe('en-desarrollo');
    expect(toFindingLevel(79)).toBe('en-desarrollo');
    expect(toFindingLevel(80)).toBe('logrado');
    expect(toFindingLevel(91)).toBe('destacado');
  });
});

describe('constantes', () => {
  it('el techo de penalidad es coherente', () => {
    expect(MAX_FALSE_POSITIVE_PENALTY).toBeGreaterThan(FALSE_POSITIVE_PENALTY);
  });
});

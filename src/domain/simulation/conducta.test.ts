import { describe, expect, it } from 'vitest';
import type { ConductaOption } from './conducta';
import { PREMATURE_PENALTY, WRONG_PENALTY, scoreConducta, toConductaLevel } from './conducta';

const CONDUCTAS: ConductaOption[] = [
  {
    id: 'c-escena',
    label: 'Asegurar la escena',
    correcta: true,
    feedback: 'Primero la seguridad.',
  },
  {
    id: 'c-seme',
    label: 'Activar el SEME y trasladar',
    correcta: true,
    requiresIds: ['c-escena'],
    feedback: 'Activar el sistema de emergencias.',
  },
  {
    id: 'c-alta',
    label: 'Alta domiciliaria con analgesia',
    correcta: false,
    feedback: 'Contraindicado.',
  },
];

describe('scoreConducta', () => {
  it('conducta completa y en orden da 100', () => {
    const r = scoreConducta(CONDUCTAS, ['c-escena', 'c-seme']);
    expect(r.correctTotal).toBe(2);
    expect(r.correctSelected).toBe(2);
    expect(r.score).toBe(100);
    expect(r.level).toBe('destacado');
    expect(r.missing).toHaveLength(0);
    expect(r.selectedWrong).toHaveLength(0);
    expect(r.premature).toHaveLength(0);
  });

  it('omitir una acción correcta baja el puntaje y la reporta', () => {
    const r = scoreConducta(CONDUCTAS, ['c-escena']);
    expect(r.correctSelected).toBe(1);
    expect(r.score).toBe(50);
    expect(r.missing.map((m) => m.id)).toEqual(['c-seme']);
    expect(r.feedback.join(' ')).toMatch(/Omitió/);
  });

  it('una acción contraindicada penaliza', () => {
    const r = scoreConducta(CONDUCTAS, ['c-escena', 'c-seme', 'c-alta']);
    expect(r.selectedWrong.map((w) => w.id)).toEqual(['c-alta']);
    expect(r.score).toBe(100 - WRONG_PENALTY);
  });

  it('elegir una acción sin su paso previo cuenta como secuencia incorrecta', () => {
    const r = scoreConducta(CONDUCTAS, ['c-seme']);
    expect(r.premature.map((p) => p.id)).toEqual(['c-seme']);
    expect(r.score).toBe(50 - PREMATURE_PENALTY);
    expect(r.feedback.join(' ')).toMatch(/Secuencia incorrecta/);
  });

  it('sin acciones correctas definidas no penaliza', () => {
    const r = scoreConducta([{ id: 'x', label: 'X', correcta: false, feedback: '' }], []);
    expect(r.score).toBe(100);
    expect(r.correctTotal).toBe(0);
  });

  it('el puntaje nunca baja de cero', () => {
    const muchasMalas: ConductaOption[] = [
      { id: 'c1', label: 'Buena', correcta: true, feedback: '' },
      { id: 'm1', label: 'Mala 1', correcta: false, feedback: '' },
      { id: 'm2', label: 'Mala 2', correcta: false, feedback: '' },
      { id: 'm3', label: 'Mala 3', correcta: false, feedback: '' },
      { id: 'm4', label: 'Mala 4', correcta: false, feedback: '' },
      { id: 'm5', label: 'Mala 5', correcta: false, feedback: '' },
      { id: 'm6', label: 'Mala 6', correcta: false, feedback: '' },
      { id: 'm7', label: 'Mala 7', correcta: false, feedback: '' },
      { id: 'm8', label: 'Mala 8', correcta: false, feedback: '' },
    ];
    const r = scoreConducta(muchasMalas, ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8']);
    expect(r.score).toBe(0);
    expect(r.level).toBe('insuficiente');
  });
});

describe('toConductaLevel', () => {
  it('respeta los umbrales', () => {
    expect(toConductaLevel(59)).toBe('insuficiente');
    expect(toConductaLevel(60)).toBe('en-desarrollo');
    expect(toConductaLevel(80)).toBe('logrado');
    expect(toConductaLevel(91)).toBe('destacado');
  });
});

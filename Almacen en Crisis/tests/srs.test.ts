import { describe, expect, it } from 'vitest';
import { intervalo, nuevas, pendientes, reparto, responder, sesionTurnoNoche, type AjustesSrs } from '../src/engine/systems/srs.ts';
import { diasEntre, sumarDias } from '../src/engine/systems/fechas.ts';

const AJ: AjustesSrs = { intervalos: [1, 2, 4, 7, 14], acortarDesde: '2027-01-08', factorAcortado: 0.5 };

describe('fechas', () => {
  it('suma días cruzando meses y años', () => {
    expect(sumarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(sumarDias('2027-03-27', 2)).toBe('2027-03-29'); // cambio de hora
    expect(diasEntre('2026-12-04', '2027-01-15')).toBe(42);
  });
});

describe('Leitner', () => {
  it('pregunta nueva acertada: pasa de la caja 1 a la 2 y vuelve en 2 días', () => {
    const e = responder(undefined, true, '2026-12-05', AJ);
    expect(e.caja).toBe(2);
    expect(e.proxima).toBe('2026-12-07');
    expect(e.vistas).toBe(1);
    expect(e.aciertos).toBe(1);
  });

  it('pregunta nueva fallada: se queda en la caja 1 y vuelve al día siguiente', () => {
    const e = responder(undefined, false, '2026-12-05', AJ);
    expect(e.caja).toBe(1);
    expect(e.proxima).toBe('2026-12-06');
  });

  it('cada acierto sube una caja con intervalos 2, 4, 7 y 14 días', () => {
    let e = responder(undefined, true, '2026-12-01', AJ); // caja 2
    e = responder(e, true, '2026-12-03', AJ);
    expect([e.caja, e.proxima]).toEqual([3, '2026-12-07']);
    e = responder(e, true, '2026-12-07', AJ);
    expect([e.caja, e.proxima]).toEqual([4, '2026-12-14']);
    e = responder(e, true, '2026-12-14', AJ);
    expect([e.caja, e.proxima]).toEqual([5, '2026-12-28']);
  });

  it('en la caja 5 un acierto la mantiene en la 5', () => {
    const e = responder({ caja: 5, proxima: '2026-12-01', vistas: 4, aciertos: 4, ultima: '2026-11-17' }, true, '2026-12-01', AJ);
    expect(e.caja).toBe(5);
    expect(e.proxima).toBe('2026-12-15');
  });

  it('un fallo devuelve la pregunta a la caja 1 desde cualquier caja', () => {
    const e = responder({ caja: 4, proxima: '2026-12-10', vistas: 3, aciertos: 3, ultima: '2026-12-03' }, false, '2026-12-10', AJ);
    expect(e.caja).toBe(1);
    expect(e.proxima).toBe('2026-12-11');
    expect(e.aciertos).toBe(3);
    expect(e.vistas).toBe(4);
  });

  it('desde el 8 de enero los intervalos se acortan a la mitad (mínimo 1 día)', () => {
    expect(intervalo(5, '2027-01-07', AJ)).toBe(14);
    expect(intervalo(5, '2027-01-08', AJ)).toBe(7);
    expect(intervalo(4, '2027-01-10', AJ)).toBe(4);
    expect(intervalo(2, '2027-01-10', AJ)).toBe(1);
    expect(intervalo(1, '2027-01-10', AJ)).toBe(1);
  });

  it('pendientes: solo las que tocan hoy o antes, primero las de caja más baja', () => {
    const srs = {
      a: { caja: 3, proxima: '2026-12-05', vistas: 1, aciertos: 1, ultima: '' },
      b: { caja: 1, proxima: '2026-12-04', vistas: 1, aciertos: 0, ultima: '' },
      c: { caja: 2, proxima: '2026-12-06', vistas: 1, aciertos: 1, ultima: '' },
    };
    expect(pendientes(srs, '2026-12-05')).toEqual(['b', 'a']);
  });

  it('Turno de noche: repaso pendiente + 5 nuevas', () => {
    const todas = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
    const srs = {
      p1: { caja: 1, proxima: '2026-12-05', vistas: 1, aciertos: 0, ultima: '' },
      p2: { caja: 2, proxima: '2026-12-09', vistas: 1, aciertos: 1, ultima: '' },
      borrada: { caja: 1, proxima: '2026-12-01', vistas: 1, aciertos: 0, ultima: '' },
    };
    const s = sesionTurnoNoche(todas, srs, '2026-12-05', 5);
    expect(s.repaso).toEqual(['p1']);
    expect(s.nuevas).toEqual(['p3', 'p4', 'p5', 'p6', 'p7']);
    expect(nuevas(todas, srs, 0)).toEqual([]);
    expect(reparto(srs)).toEqual([2, 1, 0, 0, 0]);
  });
});

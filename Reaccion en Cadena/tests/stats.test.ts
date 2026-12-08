import { describe, expect, it } from 'vitest';
import { actualizarRacha, colorDominio, dominioPorApartado, dominioPorUnidad, notaFiable, notaPredicha, respondidasPorUnidad, puntosDebiles, rachaVigente, type Evento } from '../src/engine/systems/stats.ts';
import type { ConfigAsignatura, Pregunta } from '../src/engine/tipos.ts';

const cfg = {
  umbrales: { rojo: 50, naranja: 70, amarillo: 85 },
  unidades: [
    { num: 1, nombre: 'U1', peso: 60, apartados: [{ id: '1.1', titulo: '' }, { id: '1.2', titulo: '' }] },
    { num: 2, nombre: 'U2', peso: 40, apartados: [{ id: '1.1', titulo: '' }] },
  ],
} as unknown as ConfigAsignatura;
const pq = (id: string, unidad: number, apartado: string) => ({ id, unidad, apartado }) as Pregunta;
const preguntas = [pq('a', 1, '1.1'), pq('b', 1, '1.2'), pq('c', 2, '1.1')];
const ev = (idPregunta: string, acierto: boolean): Evento => ({ fecha: '', idPregunta, acierto, tiempoMs: 0, modo: 't' });

describe('Ficha del técnico', () => {
  it('usa solo las últimas 10 respuestas de cada apartado', () => {
    const eventos = [...Array(10).fill(ev('a', false)), ...Array(10).fill(ev('a', true))];
    expect(dominioPorApartado(eventos, preguntas).get('1|1.1')).toEqual({ aciertos: 10, total: 10, pct: 100 });
  });

  it('colores: rojo <50, naranja 50-69, amarillo 70-84, verde ≥85, gris sin datos', () => {
    expect(colorDominio(49, cfg.umbrales)).toBe('rojo');
    expect(colorDominio(50, cfg.umbrales)).toBe('naranja');
    expect(colorDominio(70, cfg.umbrales)).toBe('amarillo');
    expect(colorDominio(85, cfg.umbrales)).toBe('verde');
    expect(colorDominio(null, cfg.umbrales)).toBe('gris');
  });

  it('nota predicha ponderada; las unidades sin datos cuentan 0', () => {
    const porAp = dominioPorApartado([ev('a', true), ev('b', false)], preguntas);
    const porU = dominioPorUnidad(cfg, porAp);
    expect(porU.get(1)?.pct).toBe(50);
    expect(porU.get(2)?.pct).toBeNull();
    expect(notaPredicha(cfg, porU)).toBe(3); // 60% del peso × 50% = 3/10
  });

  it('la nota predicha dice «Faltan datos» hasta 150 preguntas distintas y 20 por unidad', () => {
    const muchas = Array.from({ length: 200 }, (_, i) => pq(`q${i}`, i < 180 ? 1 : 2, '1.1'));
    const eventos = muchas.slice(0, 190).map((p) => ev(p.id, true));
    const repetidas = [...eventos, ...eventos]; // repetir una pregunta no suma
    expect(notaFiable(cfg, respondidasPorUnidad(repetidas, muchas))).toEqual({ ok: false, respuestas: 190, minimo: 150 }); // UD2 solo 10
    const todas = muchas.map((p) => ev(p.id, true));
    expect(notaFiable(cfg, respondidasPorUnidad(todas, muchas)).ok).toBe(true);
  });

  it('puntos débiles: los peores primero', () => {
    const porAp = dominioPorApartado([ev('a', true), ev('b', false), ev('c', true), ev('c', false)], preguntas);
    expect(puntosDebiles(porAp, 2).map((d) => d.clave)).toEqual(['1|1.2', '2|1.1']);
  });

  it('racha de días seguidos del Turno de noche', () => {
    let r = { actual: 0, mejor: 0, ultimoDia: null as string | null };
    r = actualizarRacha(r, '2026-12-05');
    r = actualizarRacha(r, '2026-12-05');
    r = actualizarRacha(r, '2026-12-06');
    expect(r.actual).toBe(2);
    expect(rachaVigente(r, '2026-12-07')).toBe(2);
    expect(rachaVigente(r, '2026-12-08')).toBe(0);
    r = actualizarRacha(r, '2026-12-09');
    expect(r).toEqual({ actual: 1, mejor: 2, ultimoDia: '2026-12-09' });
  });
});

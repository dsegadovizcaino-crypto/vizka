// Estadísticas de la Ficha del técnico (GDD §4.4). Funciones puras, sin Phaser.
import type { ConfigAsignatura, Pregunta } from '../tipos.ts';
import { diasEntre } from './fechas.ts';

export interface Evento {
  fecha: string; // fecha y hora ISO
  idPregunta: string;
  acierto: boolean;
  tiempoMs: number;
  modo: string;
}

export interface Dominio {
  aciertos: number;
  total: number;
  pct: number | null; // null = sin datos
}

export const VENTANA = 10; // últimas respuestas que cuentan por apartado

export function claveApartado(unidad: number, apartado: string): string {
  return `${unidad}|${apartado}`;
}

/** % de acierto de cada apartado con sus últimas 10 respuestas. */
export function dominioPorApartado(eventos: Evento[], preguntas: Pregunta[]): Map<string, Dominio> {
  const info = new Map(preguntas.map((p) => [p.id, claveApartado(p.unidad, p.apartado)]));
  const porClave = new Map<string, boolean[]>();
  for (const e of eventos) {
    const k = info.get(e.idPregunta);
    if (!k) continue;
    const lista = porClave.get(k) ?? [];
    lista.push(e.acierto);
    porClave.set(k, lista);
  }
  const out = new Map<string, Dominio>();
  for (const [k, lista] of porClave) {
    const ult = lista.slice(-VENTANA);
    const aciertos = ult.filter(Boolean).length;
    out.set(k, { aciertos, total: ult.length, pct: ult.length ? (100 * aciertos) / ult.length : null });
  }
  return out;
}

/** % de cada unidad = suma de las ventanas de sus apartados. */
export function dominioPorUnidad(cfg: ConfigAsignatura, porApartado: Map<string, Dominio>): Map<number, Dominio> {
  const out = new Map<number, Dominio>();
  for (const u of cfg.unidades) {
    let aciertos = 0, total = 0;
    for (const a of u.apartados) {
      const d = porApartado.get(claveApartado(u.num, a.id));
      if (d) {
        aciertos += d.aciertos;
        total += d.total;
      }
    }
    out.set(u.num, { aciertos, total, pct: total ? (100 * aciertos) / total : null });
  }
  return out;
}

export type ColorDominio = 'rojo' | 'naranja' | 'amarillo' | 'verde' | 'gris';

export function colorDominio(pct: number | null, u: ConfigAsignatura['umbrales']): ColorDominio {
  if (pct === null) return 'gris';
  if (pct < u.rojo) return 'rojo';
  if (pct < u.naranja) return 'naranja';
  if (pct < u.amarillo) return 'amarillo';
  return 'verde';
}

/** Los `n` apartados con peor nota (solo los que ya tienen respuestas). */
export function puntosDebiles(porApartado: Map<string, Dominio>, n = 5): { clave: string; dominio: Dominio }[] {
  return [...porApartado.entries()]
    .filter(([, d]) => d.pct !== null)
    .sort(([, a], [, b]) => (a.pct as number) - (b.pct as number) || b.total - a.total)
    .slice(0, n)
    .map(([clave, dominio]) => ({ clave, dominio }));
}

/**
 * Nota predicha sobre 10: media ponderada por el peso de cada unidad.
 * Las unidades sin respuestas cuentan como 0 (para no engañar al principio).
 */
export function notaPredicha(cfg: ConfigAsignatura, porUnidad: Map<number, Dominio>): number {
  const pesoTotal = cfg.unidades.reduce((s, u) => s + u.peso, 0) || 1;
  const suma = cfg.unidades.reduce((s, u) => s + u.peso * (porUnidad.get(u.num)?.pct ?? 0), 0);
  return Math.round((suma / pesoTotal / 10) * 10) / 10;
}

/** Preguntas distintas respondidas alguna vez, por unidad. */
export function respondidasPorUnidad(eventos: Evento[], preguntas: Pregunta[]): Map<number, number> {
  const unidad = new Map(preguntas.map((p) => [p.id, p.unidad]));
  const vistas = new Set<string>();
  const out = new Map<number, number>();
  for (const e of eventos) {
    const u = unidad.get(e.idPregunta);
    if (u === undefined || vistas.has(e.idPregunta)) continue;
    vistas.add(e.idPregunta);
    out.set(u, (out.get(u) ?? 0) + 1);
  }
  return out;
}

/** ¿Hay datos suficientes para predecir la nota? Si no, se muestra «Faltan datos». */
export function notaFiable(cfg: ConfigAsignatura, respondidas: Map<number, number>): { ok: boolean; respuestas: number; minimo: number } {
  const min = cfg.notaFiable ?? { respuestas: 150, porUnidad: 20 };
  const respuestas = cfg.unidades.reduce((s, u) => s + (respondidas.get(u.num) ?? 0), 0);
  const ok = respuestas >= min.respuestas && cfg.unidades.every((u) => (respondidas.get(u.num) ?? 0) >= min.porUnidad);
  return { ok, respuestas, minimo: min.respuestas };
}

export interface Racha {
  actual: number;
  mejor: number;
  ultimoDia: string | null;
}

/** Actualiza la racha de días seguidos al terminar un Turno de noche. */
export function actualizarRacha(r: Racha, fecha: string): Racha {
  if (r.ultimoDia === fecha) return r;
  const seguida = r.ultimoDia !== null && diasEntre(r.ultimoDia, fecha) === 1;
  const actual = seguida ? r.actual + 1 : 1;
  return { actual, mejor: Math.max(r.mejor, actual), ultimoDia: fecha };
}

/** Racha que se ve hoy: si ayer no se jugó, ya está rota. */
export function rachaVigente(r: Racha, fecha: string): number {
  if (!r.ultimoDia) return 0;
  return diasEntre(r.ultimoDia, fecha) <= 1 ? r.actual : 0;
}

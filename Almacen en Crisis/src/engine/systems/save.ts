// Guardado de la partida en localStorage (GDD §4.5). Todo acceso va dentro de try/catch:
// si el navegador no deja guardar (modo privado, cuota llena…), el juego sigue funcionando.
import type { Dir } from '../tipos.ts';
import type { EstadoTarjeta } from './srs.ts';
import type { Evento, Racha } from './stats.ts';

export const VERSION_GUARDADO = 1;

export interface Partida {
  version: number;
  creada: string;
  actualizada: string;
  jugador: {
    nombre: string;
    aspecto: number; // índice en config.aspectosJugador
    femenino: boolean;
    mapa: string;
    x: number;
    y: number;
    dir: Dir;
  };
  monedas: number;
  srs: Record<string, EstadoTarjeta>;
  eventos: Evento[];
  racha: Racha;
  misiones: Record<string, { completada: boolean; mejor: number; intentos: number }>;
  flags: Record<string, boolean>;
  cartelesLeidos: string[];
  /** Conceptos dominados en la práctica = fichas del Manual del técnico desbloqueadas. */
  fichas?: string[];
}

export interface Almacen {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

function almacenPorDefecto(): Almacen | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function clave(idAsignatura: string): string {
  return `vizka:${idAsignatura}:partida`;
}

export function partidaNueva(
  nombre: string,
  aspecto: number,
  femenino: boolean,
  inicio: { mapa: string; x: number; y: number; dir: Dir },
  monedas: number,
  ahora: string,
): Partida {
  return {
    version: VERSION_GUARDADO,
    creada: ahora,
    actualizada: ahora,
    jugador: { nombre, aspecto, femenino, ...inicio },
    monedas,
    srs: {},
    eventos: [],
    racha: { actual: 0, mejor: 0, ultimoDia: null },
    misiones: {},
    flags: {},
    cartelesLeidos: [],
    fichas: [],
  };
}

/** Comprueba que lo leído tiene la forma de una partida. */
export function esPartida(x: unknown): x is Partida {
  const p = x as Partida;
  return (
    !!p && typeof p === 'object' && p.version === VERSION_GUARDADO &&
    !!p.jugador && typeof p.jugador.nombre === 'string' &&
    typeof p.srs === 'object' && Array.isArray(p.eventos) && !!p.racha
  );
}

export function cargar(idAsignatura: string, almacen = almacenPorDefecto()): Partida | null {
  try {
    const txt = almacen?.getItem(clave(idAsignatura));
    if (!txt) return null;
    const p = JSON.parse(txt);
    return esPartida(p) ? p : null;
  } catch {
    return null;
  }
}

export function guardar(idAsignatura: string, p: Partida, almacen = almacenPorDefecto()): boolean {
  try {
    if (!almacen) return false;
    p.actualizada = new Date().toISOString();
    almacen.setItem(clave(idAsignatura), JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function borrar(idAsignatura: string, almacen = almacenPorDefecto()): void {
  try {
    almacen?.removeItem(clave(idAsignatura));
  } catch {
    /* nada */
  }
}

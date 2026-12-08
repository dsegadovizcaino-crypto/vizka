// Opciones del jugador (música y efectos). Valen para todos los juegos VIZKA del navegador,
// así que se guardan aparte de la partida. Siempre dentro de try/catch.
export interface Opciones {
  musica: boolean;
  efectos: boolean;
  /** Modo examen: en las mecánicas de cálculo no hay calculadora (se calcula a mano). */
  sinCalculadora: boolean;
}

const CLAVE = 'vizka:opciones';
let actuales: Opciones | null = null;

export function opciones(): Opciones {
  if (actuales) return actuales;
  actuales = { musica: true, efectos: true, sinCalculadora: false };
  try {
    const txt = typeof localStorage !== 'undefined' ? localStorage.getItem(CLAVE) : null;
    if (txt) Object.assign(actuales, JSON.parse(txt));
  } catch {
    /* se quedan las de por defecto */
  }
  return actuales;
}

export function cambiarOpcion(k: keyof Opciones, v: boolean): void {
  opciones()[k] = v;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(actuales));
  } catch {
    /* no se pudo guardar: vale solo para esta sesión */
  }
}

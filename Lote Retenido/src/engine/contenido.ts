// Acceso al contenido de la asignatura activa. El motor nunca importa JSON directamente:
// main.ts le pasa el contenido con usarContenido().
import type { Contenido, Pregunta, SeleccionPreguntas } from './tipos.ts';

let actual: Contenido | null = null;
let indice = new Map<string, Pregunta>();

/** El contenido activo o null (para quien puede funcionar sin él, como la música). */
export function contenidoOpcional(): Contenido | null {
  return actual;
}

export function usarContenido(c: Contenido): void {
  actual = c;
  indice = new Map(c.preguntas.map((p) => [p.id, p]));
}

export function contenido(): Contenido {
  if (!actual) throw new Error('No hay contenido cargado');
  return actual;
}

export function pregunta(id: string): Pregunta | undefined {
  return indice.get(id);
}

export function tituloApartado(unidad: number, apartado: string): string {
  const u = contenido().config.unidades.find((x) => x.num === unidad);
  return u?.apartados.find((a) => a.id === apartado)?.titulo ?? '';
}

/** ¿Cumple la pregunta el filtro de una misión? (sin mirar ids ni max) */
export function cumpleFiltro(sel: SeleccionPreguntas, p: Pregunta): boolean {
  return (sel.unidad === undefined || p.unidad === sel.unidad) &&
    (!sel.unidades || sel.unidades.includes(p.unidad)) &&
    (!sel.apartados || sel.apartados.includes(p.apartado));
}

/** Elige preguntas según un filtro (ids concretos, o unidad(es) + apartados). */
export function seleccionar(sel: SeleccionPreguntas, banco: Pregunta[]): Pregunta[] {
  let lista = sel.ids ? sel.ids.map((id) => banco.find((p) => p.id === id)).filter((p): p is Pregunta => !!p) : banco;
  lista = lista.filter((p) => cumpleFiltro(sel, p));
  return sel.max ? lista.slice(0, sel.max) : lista;
}

/** Reparte n preguntas entre unidades según su peso en el examen (método del mayor resto). */
export function repartoPorPeso(pesos: { num: number; peso: number }[], n: number): Map<number, number> {
  const total = pesos.reduce((s, u) => s + u.peso, 0) || 1;
  const crudo = pesos.map((u) => ({ num: u.num, v: (u.peso / total) * n }));
  const r = new Map(crudo.map((u) => [u.num, Math.floor(u.v)]));
  let falta = n - [...r.values()].reduce((s, v) => s + v, 0);
  for (const u of [...crudo].sort((a, b) => (b.v % 1) - (a.v % 1))) {
    if (falta <= 0) break;
    r.set(u.num, r.get(u.num)! + 1);
    falta--;
  }
  return r;
}

export function barajar<T>(lista: T[], rnd: () => number = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

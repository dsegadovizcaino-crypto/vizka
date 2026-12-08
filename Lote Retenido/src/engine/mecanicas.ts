// Lógica pura de las mecánicas nuevas (sin Phaser): se usa en la escena Mecanica, en el
// validador y en los tests. No sabe nada de química: solo números, bloques y recuentos.
import { barajar } from './contenido.ts';
import type { EspecieAjuste, MecMedirCrono, MecMedirMeseta, MecValorar, ProblemaCalculo } from './tipos.ts';

// ---------------- Evaluador de expresiones ----------------
// Admite números (con coma o punto decimal), variables, + − × ÷ * / ^, paréntesis,
// notación E (6,022E23) y las funciones log (base 10), ln, raiz/sqrt, exp y trigonométricas en grados
// (sen/sin, cos, tan y sus inversas asen/asin, acos, atan, que devuelven grados). No usa eval().

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

function tokenizar(s: string): Tok[] {
  const out: Tok[] = [];
  const src = s.replace(/×/g, '*').replace(/·/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√/g, 'raiz');
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') { i++; continue; }
    const num = /^(\d+([.,]\d*)?|[.,]\d+)(E[+-]?\d+)?/i.exec(src.slice(i));
    if (num) {
      out.push({ t: 'num', v: Number(num[0].replace(',', '.')) });
      i += num[0].length;
      continue;
    }
    const id = /^[A-Za-zÁÉÍÓÚáéíóúñ_][\wÁÉÍÓÚáéíóúñ]*/.exec(src.slice(i));
    if (id) {
      out.push({ t: 'id', v: id[0] });
      i += id[0].length;
      continue;
    }
    if ('+-*/^()'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
      continue;
    }
    throw new Error(`Carácter no válido: ${c}`);
  }
  return out;
}

const RAD = Math.PI / 180;
const FUNCIONES: Record<string, (x: number) => number> = {
  log: Math.log10, ln: Math.log, raiz: Math.sqrt, sqrt: Math.sqrt, exp: Math.exp,
  sen: (x) => Math.sin(x * RAD), sin: (x) => Math.sin(x * RAD), cos: (x) => Math.cos(x * RAD), tan: (x) => Math.tan(x * RAD),
  asen: (x) => Math.asin(x) / RAD, asin: (x) => Math.asin(x) / RAD, acos: (x) => Math.acos(x) / RAD, atan: (x) => Math.atan(x) / RAD,
};

/** Calcula una expresión. Lanza un error si está mal escrita o falta una variable. */
export function evaluar(expr: string, vars: Record<string, number> = {}): number {
  const toks = tokenizar(expr);
  let p = 0;
  const ver = () => toks[p];
  const esOp = (v: string) => ver()?.t === 'op' && ver()!.v === v;
  const suma = (): number => {
    let v = producto();
    while (esOp('+') || esOp('-')) {
      const op = toks[p++].v;
      const d = producto();
      v = op === '+' ? v + d : v - d;
    }
    return v;
  };
  const producto = (): number => {
    let v = unario();
    while (esOp('*') || esOp('/')) {
      const op = toks[p++].v;
      const d = unario();
      v = op === '*' ? v * d : v / d;
    }
    return v;
  };
  const unario = (): number => {
    if (esOp('-')) { p++; return -unario(); }
    if (esOp('+')) { p++; return unario(); }
    return potencia();
  };
  const potencia = (): number => {
    const b = atomo();
    if (esOp('^')) { p++; return Math.pow(b, unario()); }
    return b;
  };
  const atomo = (): number => {
    const t = toks[p++];
    if (!t) throw new Error('Expresión incompleta');
    if (t.t === 'num') return t.v;
    if (t.t === 'op' && t.v === '(') {
      const v = suma();
      if (!esOp(')')) throw new Error('Falta un paréntesis');
      p++;
      return v;
    }
    if (t.t === 'id') {
      const f = FUNCIONES[t.v.toLowerCase()];
      if (f && esOp('(')) return f(atomo());
      if (t.v in vars) return vars[t.v];
      throw new Error(`Variable desconocida: ${t.v}`);
    }
    throw new Error(`Símbolo inesperado: ${t.v}`);
  };
  const v = suma();
  if (p < toks.length) throw new Error('Sobran símbolos');
  return v;
}

/** Igualdad con tolerancia relativa (para comparar resultados redondeados). */
export function casiIgual(a: number, b: number, tolRel = 0.01): boolean {
  if (a === b) return true;
  return Math.abs(a - b) <= tolRel * Math.max(Math.abs(a), Math.abs(b), 1e-12);
}

/** Número con coma decimal, a la española: 0.1002 → "0,1002". */
export function formatear(n: number, decimales: number): string {
  if (!Number.isFinite(n)) return 'Error';
  return n.toFixed(decimales).replace('.', ',');
}

/** Número para la pantalla de la calculadora: hasta 10 caracteres, con E si es muy grande o pequeño. */
export function pantallaCalculadora(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e9 || abs < 1e-4) {
    const [m, e] = n.toExponential(3).split('e');
    return `${m.replace('.', ',')}E${Number(e)}`;
  }
  return String(Number(n.toPrecision(8))).replace('.', ',').slice(0, 10);
}

// ---------------- Calcular ----------------

/** Conversión que lleva de una unidad a otra (null si no hace falta). */
export function conversionNecesaria<T extends { de: string; a: string }>(lista: T[], de: string, a: string): T | null | undefined {
  if (de === a) return null;
  return lista.find((c) => c.de === de && c.a === a);
}

/** Resultado de un problema con los datos bien colocados y convertidos. */
export function resolverProblema(pr: ProblemaCalculo, conversiones: { de: string; a: string; expr: string }[]): number {
  const vars: Record<string, number> = {};
  for (const h of pr.huecos) {
    const d = pr.datos[h.dato];
    const conv = conversionNecesaria(conversiones, d.unidad, h.unidad);
    vars[h.variable] = conv ? evaluar(conv.expr, { x: d.valor }) : d.valor;
  }
  return evaluar(pr.expr, vars);
}

// ---------------- Construir ----------------

/** Bloques que se ven: los correctos y las trampas, barajados. */
export function bloquesConstruir(piezas: string[], trampas: { pieza: string }[], rnd: () => number = Math.random): string[] {
  return barajar([...piezas, ...trampas.map((t) => t.pieza)], rnd);
}

/** ¿Es este bloque el siguiente correcto? Devuelve 'ok', 'trampa' u 'orden'. */
export function comprobarBloque(piezas: string[], colocadas: number, bloque: string): 'ok' | 'trampa' | 'orden' {
  if (piezas[colocadas] === bloque) return 'ok';
  return piezas.includes(bloque) ? 'orden' : 'trampa';
}

// ---------------- Ajustar ----------------

/** Elementos de la ecuación en orden de aparición. */
export function elementos(reactivos: EspecieAjuste[], productos: EspecieAjuste[]): string[] {
  const out: string[] = [];
  for (const e of [...reactivos, ...productos]) for (const k of Object.keys(e.atomos)) if (!out.includes(k)) out.push(k);
  return out;
}

/** Recuento de cada elemento a un lado: coeficiente × subíndice. */
export function contar(especies: EspecieAjuste[], coefs: number[]): Record<string, number> {
  const r: Record<string, number> = {};
  especies.forEach((e, i) => {
    for (const [k, n] of Object.entries(e.atomos)) r[k] = (r[k] ?? 0) + n * (coefs[i] ?? 0);
  });
  return r;
}

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));

export type EstadoAjuste = { ok: true } | { ok: false; motivo: 'descuadre'; elemento: string; izq: number; der: number } | { ok: false; motivo: 'simplificar'; factor: number };

/** Comprueba un ajuste: todos los elementos cuadran y los coeficientes son los mínimos enteros. */
export function comprobarAjuste(reactivos: EspecieAjuste[], productos: EspecieAjuste[], coefs: number[]): EstadoAjuste {
  const izq = contar(reactivos, coefs.slice(0, reactivos.length));
  const der = contar(productos, coefs.slice(reactivos.length));
  for (const el of elementos(reactivos, productos)) {
    if ((izq[el] ?? 0) !== (der[el] ?? 0)) return { ok: false, motivo: 'descuadre', elemento: el, izq: izq[el] ?? 0, der: der[el] ?? 0 };
  }
  const factor = coefs.reduce((a, b) => mcd(a, b), 0);
  if (factor > 1) return { ok: false, motivo: 'simplificar', factor };
  return { ok: true };
}

// ---------------- Valorar ----------------

/** Fases del matraz según el volumen añadido: sin color, destello que se va (cerca) o viraje fijo. */
export function colorValoracion(v: number, veq: number, gota: number): 'antes' | 'cerca' | 'viraje' | 'pasado' {
  if (v > veq + gota * 1.01) return 'pasado';
  if (v >= veq - 1e-9) return 'viraje';
  if (v >= veq - 1) return 'cerca';
  return 'antes';
}

/** Lecturas posibles del menisco: la correcta (parte de abajo) y errores típicos, barajadas. */
export function lecturasMenisco(v: number, rnd: () => number = Math.random): { texto: string; ok: boolean }[] {
  const op = [v, v - 0.1, v + 0.1, v - 0.05].map((x) => Math.max(0, x));
  const vistos = new Set<string>();
  const lista = op
    .map((x, i) => ({ texto: `${formatear(x, 2)} mL`, ok: i === 0 }))
    .filter((o) => (vistos.has(o.texto) ? false : (vistos.add(o.texto), true)));
  return barajar(lista, rnd);
}

/** Opciones del cálculo final con el volumen leído: la correcta y las de los errores típicos. */
export function opcionesValoracion(m: MecValorar, datos: Record<string, number>, vLeido: number, rnd: () => number = Math.random): { texto: string; ok: boolean; porque?: string }[] {
  const vars = { ...datos, V: vLeido };
  const f = (e: string) => `${formatear(evaluar(e, vars), m.calculo.decimales)} ${m.calculo.unidad}`;
  const buena = f(m.calculo.expr);
  const vistos = new Set([buena]);
  const malas = m.calculo.errores
    .map((e) => ({ texto: f(e.expr), ok: false, porque: e.porque }))
    .filter((o) => (vistos.has(o.texto) ? false : (vistos.add(o.texto), true)))
    .slice(0, 3);
  return barajar([{ texto: buena, ok: true }, ...malas], rnd);
}

// ---------------- Medir (meseta) ----------------

type RondaMeseta = MecMedirMeseta['rondas'][number];
type MecMedir = MecMedirMeseta;

/** Segundos que dura el rebote desde el subenfriamiento hasta la meseta. */
export const REBOTE = 0.6;

/** Instantes clave de la curva: t1 llega a Tm, t2 acaba el subenfriamiento (empieza la meseta), t3 acaba la meseta. */
export function tiemposMeseta(r: RondaMeseta): { t1: number; t2: number; t3: number } {
  const v = Math.abs(r.pendiente) || 1;
  const t1 = Math.abs(r.Tm - r.T0) / v;
  const t2 = t1 + r.sub / v;
  return { t1, t2, t3: t2 + REBOTE + r.duracion };
}

/** Temperatura de la curva en el instante t (s). */
export function curvaMeseta(r: RondaMeseta, t: number): number {
  const { t1, t2, t3 } = tiemposMeseta(r);
  if (t < t1) return r.T0 + r.pendiente * t;
  if (t < t2) return r.Tm + r.pendiente * (t - t1);
  const fondo = r.Tm + r.pendiente * (t2 - t1);
  if (t < t2 + REBOTE) return fondo + (r.Tm - fondo) * ((t - t2) / REBOTE);
  if (t < t3) return r.Tm;
  return r.Tm + r.pendiente * (t - t3);
}

/** Dónde está la curva: yendo hacia Tm, pasándose, en la meseta o ya fuera de ella. */
export function estadoMeseta(r: RondaMeseta, t: number): 'antes' | 'sub' | 'meseta' | 'despues' {
  const { t1, t2, t3 } = tiemposMeseta(r);
  if (t < t1) return 'antes';
  if (t < t2) return 'sub';
  return t < t3 ? 'meseta' : 'despues';
}

/** Lecturas de la meseta: la correcta (Tm) y los errores típicos (el fondo del subenfriamiento, la inicial, la final). */
export function lecturasMeseta(m: MecMedir, r: RondaMeseta, rnd: () => number = Math.random): { texto: string; ok: boolean }[] {
  const { t1, t2, t3 } = tiemposMeseta(r);
  const f = (x: number) => `${formatear(x, m.decimales)} ${m.unidad}`;
  const cand = [r.Tm, r.Tm + r.pendiente * (t2 - t1), r.T0, r.Tm + r.pendiente * 3, curvaMeseta(r, t3 + 3)];
  const vistos = new Set<string>();
  const lista = cand
    .map((x, i) => ({ texto: f(x), ok: i === 0 }))
    .filter((o) => (vistos.has(o.texto) ? false : (vistos.add(o.texto), true)))
    .slice(0, 4);
  return barajar(lista, rnd);
}

// ---------------- Medir (cronómetro) ----------------

type RondaCrono = MecMedirCrono['rondas'][number];

/** Segundos de pantalla: hasta la marca de arriba, entre las dos marcas y después de la de abajo. */
export const CRONO = { entrada: 1.4, paso: 3.6, salida: 1.4, tolerancia: 0.3 } as const;
/** Altura de las marcas en el tubo (0 = arriba del todo, 1 = abajo del todo). */
export const MARCAS = { arriba: 0.25, abajo: 0.8 } as const;

/** Duración total de la animación en pantalla. */
export function duracionCrono(): number {
  return CRONO.entrada + CRONO.paso + CRONO.salida;
}

/** Altura del nivel (0 arriba, 1 abajo) en el instante τ de pantalla: baja a velocidad constante. */
export function nivelCrono(tau: number): number {
  const v = (MARCAS.abajo - MARCAS.arriba) / CRONO.paso;
  return Math.max(0, Math.min(1, MARCAS.arriba + (tau - CRONO.entrada) * v));
}

/** Instante de pantalla en que el nivel pasa por cada marca. */
export function pasoMarca(marca: 'arriba' | 'abajo'): number {
  return marca === 'arriba' ? CRONO.entrada : CRONO.entrada + CRONO.paso;
}

/** ¿Se ha pulsado a tiempo en esa marca? */
export function estadoCrono(tau: number, marca: 'arriba' | 'abajo'): 'antes' | 'ok' | 'tarde' {
  const d = tau - pasoMarca(marca);
  if (d < -CRONO.tolerancia) return 'antes';
  return d > CRONO.tolerancia ? 'tarde' : 'ok';
}

/** Lo que marca el cronómetro (s reales, con una décima) entre dos instantes de pantalla. */
export function relojCrono(r: RondaCrono, desde: number, hasta: number): number {
  return Math.round(((hasta - desde) * r.t) / CRONO.paso * 10) / 10;
}

/** Resultados para elegir: constante × tiempo y los errores típicos (minutos, al revés, la coma corrida). */
export function resultadosCrono(m: MecMedirCrono, r: RondaCrono, t: number, rnd: () => number = Math.random): { texto: string; ok: boolean }[] {
  const f = (x: number) => `${formatear(x, m.decimales)} ${m.unidad}`;
  const cand = [r.constante * t, (r.constante * t) / 60, t / r.constante, (r.constante * t) / 10, r.constante * t * 10];
  const vistos = new Set<string>();
  const lista = cand
    .map((x, i) => ({ texto: f(x), ok: i === 0 }))
    .filter((o) => (vistos.has(o.texto) ? false : (vistos.add(o.texto), true)))
    .slice(0, 4);
  return barajar(lista, rnd);
}

// ---------------- Medir (alinear e igualar) ----------------

/** Número con signo (+/−) y coma decimal: 8.64 → "+8,64". */
export function formatearConSigno(n: number, decimales: number): string {
  const t = formatear(Math.abs(n), decimales);
  return n > 0 ? `+${t}` : n < 0 && Number(t.replace(',', '.')) !== 0 ? `−${t}` : t;
}

/** Opciones de la pregunta que sigue a la lectura: la primera es la buena; se barajan. */
export function opcionesLectura(p: { opciones: string[] }, rnd: () => number = Math.random): { texto: string; ok: boolean }[] {
  return barajar(p.opciones.map((texto, i) => ({ texto, ok: i === 0 })), rnd);
}

/** Alinear: tolerancia del borde (px) y límites del compensador y del borde. */
export const ALINEAR = { tolerancia: 1, maxFranja: 5, maxBorde: 40, minBorde: 8 } as const;

/** ¿Se puede leer? Primero hay que quitar la franja; después, el borde en la cruz. */
export function estadoAlinear(franja: number, borde: number): 'franja' | 'cruz' | 'ok' {
  if (franja !== 0) return 'franja';
  return Math.abs(borde) > ALINEAR.tolerancia ? 'cruz' : 'ok';
}

/** Igualar: medio ángulo entre los dos semicampos, paso del analizador (normal y rápido) y tolerancia. */
export const IGUALAR = { delta: 8, paso: 0.5, pasoRapido: 2, tolerancia: 0.5, falso: 4, limite: 90 } as const;

/** Distancia (en grados, de −90 a 90) entre el analizador y la igualación: la luz se repite cada 180°. */
function distanciaIgualar(a: number, valor: number): number {
  let d = (a - valor) % 180;
  if (d > 90) d -= 180;
  if (d <= -90) d += 180;
  return d;
}

/** Brillo (0 a 1) de cada semicampo con el analizador en `a`. Iguales y oscuros en `valor`; iguales y claros a 90°. */
export function brillosIgualar(a: number, valor: number): { izq: number; der: number } {
  const d = distanciaIgualar(a, valor) * (Math.PI / 180);
  const dl = IGUALAR.delta * (Math.PI / 180);
  return { izq: Math.sin(d + dl) ** 2, der: Math.sin(d - dl) ** 2 };
}

/** ¿Se puede leer? 'claro' = igualados pero brillantes (el punto falso, a 90°). */
export function estadoIgualar(a: number, valor: number): 'ok' | 'claro' | 'desigual' {
  const d = Math.abs(distanciaIgualar(a, valor));
  if (d <= IGUALAR.tolerancia) return 'ok';
  return 90 - d <= IGUALAR.falso ? 'claro' : 'desigual';
}

/** Gira el analizador `pasos` (con signo) sin salirse de ±90°. */
export function girarAnalizador(a: number, grados: number): number {
  return Math.max(-IGUALAR.limite, Math.min(IGUALAR.limite, Math.round((a + grados) * 100) / 100));
}


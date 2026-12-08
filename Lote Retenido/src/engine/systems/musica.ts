// Música chiptune ORIGINAL, compuesta para VIZKA y tocada con Web Audio (sin archivos).
// Cada tema tiene: melodía (pulso), bajo (triángulo), arpegio suave y batería de ruido.
//
// Cómo se escribe un tema: la melodía va en corcheas, una ficha por corchea:
//   "C5" = nota · "-" = mantener la anterior · "." = silencio.  "|" separa compases (8 corcheas).
// Los acordes (uno por compás) generan el bajo y el arpegio. La batería: k = bombo, s = caja, h = charles.
import { contextoAudio } from './audio.ts';
import { opciones } from './opciones.ts';
import { contenidoOpcional } from '../contenido.ts';

export interface Tema {
  bpm: number;
  melodia: string;
  acordes: string[];
  /** Patrón del bajo en un compás: R = fundamental, Q = quinta, O = octava, "." = nada. */
  bajo: string;
  bateria?: string;
  arpegio?: boolean;
  /** La melodía con onda triangular (más suave), para temas tranquilos. */
  suave?: boolean;
  /** Suena una vez y se calla (la victoria). */
  unaVez?: boolean;
}

export const TEMAS: Record<string, Tema> = {
  titulo: {
    bpm: 120, acordes: ['C', 'G', 'Am', 'F'], bajo: 'R.O.Q.O.', bateria: 'k.h.s.h.', arpegio: true,
    melodia: 'E5 - G5 - C6 - B5 A5 | G5 - - E5 D5 - C5 - | A4 - C5 - E5 - D5 C5 | F5 - E5 - D5 - - -',
  },
  alegre: {
    bpm: 112, acordes: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'], bajo: 'R.Q.R.Q.', bateria: 'k.h.s.hh', arpegio: true,
    melodia: 'A4 - C5 - F5 - E5 F5 | G5 - E5 - C5 - - . | D5 - F5 - A5 - G5 F5 | D5 - - - . . C5 D5 | ' +
      'F5 - A4 - C5 - F5 - | E5 - G5 - E5 - C5 - | D5 - F5 - Bb5 - A5 G5 | E5 - - - . . . .',
  },
  misterio: {
    bpm: 100, acordes: ['Am', 'Am', 'F', 'E'], bajo: 'R..R..Q.', bateria: 'k...s..h',
    melodia: 'A4 - . C5 B4 - A4 - | E5 - - - . D5 C5 B4 | C5 - A4 - F4 - A4 C5 | B4 - - - G#4 - - .',
  },
  fluido: {
    bpm: 108, acordes: ['Dm', 'G', 'Dm', 'C'], bajo: 'R.Q.O.Q.', bateria: 'k.h.s.h.', arpegio: true,
    melodia: 'D5 - F5 - A5 - F5 - | B5 - A5 - G5 - - . | F5 - E5 D5 E5 - A4 - | C5 - E5 - G5 - - .',
  },
  ritmo: {
    bpm: 124, acordes: ['G', 'D', 'Em', 'C'], bajo: 'RRQRORQR', bateria: 'k.hsk.hs',
    melodia: 'G4 G4 . B4 D5 . B4 D5 | A5 - F#5 - D5 - . . | E5 E5 . G5 B5 . G5 E5 | C5 - E5 - G5 - - .',
  },
  calma: {
    bpm: 104, acordes: ['Bb', 'Gm', 'Eb', 'F'], bajo: 'R...Q...', bateria: 'k.h.s.h.', arpegio: true, suave: true,
    melodia: 'D5 - - F5 Bb5 - - . | G5 - F5 - D5 - . . | Eb5 - G5 - Bb5 - G5 Eb5 | F5 - - - C5 - - .',
  },
  energia: {
    bpm: 116, acordes: ['Em', 'C', 'D', 'B'], bajo: 'R.RQR.RO', bateria: 'k.hsk.hh', arpegio: true,
    melodia: 'E5 . E5 G5 B5 - G5 E5 | C5 - E5 - G5 - E5 . | D5 - F#5 - A5 - F#5 D5 | B4 - D#5 - F#5 - - .',
  },
  solemne: {
    bpm: 96, acordes: ['Cm', 'Ab', 'Fm', 'G'], bajo: 'R...R...', bateria: 'k...s...',
    melodia: 'C5 - - - G4 - - . | Ab4 - C5 - Eb5 - - . | F5 - Eb5 - D5 - C5 - | B4 - - - D5 - - .',
  },
  combate: {
    bpm: 150, acordes: ['Am', 'Am', 'F', 'G'], bajo: 'RORORORO', bateria: 'k.hsk.hs',
    melodia: 'A4 C5 E5 A5 G5 E5 C5 E5 | A4 C5 E5 A5 B5 A5 G5 E5 | F5 - A5 - C6 - A5 F5 | G5 - B5 - D6 - B5 G5',
  },
  noche: {
    bpm: 84, acordes: ['Dm', 'Bb', 'Gm', 'A'], bajo: 'R.......', arpegio: true, suave: true,
    melodia: 'D5 - - - A4 - - - | F5 - - - D5 - - - | G5 - - - Bb4 - - - | A4 - - - C#5 - E5 -',
  },
  victoria: {
    bpm: 140, acordes: ['C', 'G', 'C'], bajo: 'R.R.Q.R.', unaVez: true,
    melodia: 'C5 E5 G5 C6 - - G5 C6 | D6 - B5 - G5 - D6 - | C6 - - - - - - .',
  },
};

/** Si un tema no existe, se usa este otro (así el motor puede pedir temas nuevos sin romper cartuchos viejos). */
const ALTERNATIVA: Record<string, string> = { jefe: 'combate' };

/** Temas disponibles: los del motor y, encima, los de la asignatura (`config.musica`, mismo formato). */
export function temasActivos(): Record<string, Tema> {
  return { ...TEMAS, ...(contenidoOpcional()?.config.musica ?? {}) };
}

/** El tema que suena con ese nombre (o su alternativa), o null. */
export function buscarTema(nombre: string, temas: Record<string, Tema> = temasActivos()): Tema | null {
  return temas[nombre] ?? (ALTERNATIVA[nombre] ? temas[ALTERNATIVA[nombre]] ?? null : null);
}

/** Errores de escritura de un tema (vacío si está bien): 8 corcheas por compás, un acorde por compás… */
export function erroresTema(t: Tema): string[] {
  const e: string[] = [];
  try {
    const { pasos } = leerMelodia(t.melodia);
    if (pasos !== t.acordes.length * 8) e.push(`tiene ${pasos / 8} compases de melodía y ${t.acordes.length} acordes`);
    t.melodia.split('|').forEach((c, k) => { if (c.trim().split(/\s+/).length !== 8) e.push(`el compás ${k + 1} no tiene 8 corcheas`); });
    t.acordes.forEach((a) => acorde(a));
  } catch (err) {
    e.push(String((err as Error).message));
  }
  if (t.bajo.length !== 8 || /[^RQO.]/.test(t.bajo)) e.push('el bajo debe tener 8 letras (R, Q, O o .)');
  if (t.bateria && (t.bateria.length !== 8 || /[^ksh.]/.test(t.bateria))) e.push('la batería debe tener 8 letras (k, s, h o .)');
  if (!(t.bpm >= 50 && t.bpm <= 200)) e.push(`bpm ${t.bpm} fuera de 50–200`);
  return e;
}

// ---------- Teoría mínima (funciones puras, probadas en tests/musica.test.ts) ----------

const NOTAS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C#5" → número MIDI (Do central C4 = 60). */
export function midi(nota: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(nota);
  if (!m) throw new Error(`Nota no válida: ${nota}`);
  const alter = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + NOTAS[m[1]] + alter;
}

export function frecuencia(nMidi: number): number {
  return 440 * Math.pow(2, (nMidi - 69) / 12);
}

/** "F#m" → { raiz: 6, menor: true } (raíz de 0 a 11). */
export function acorde(nombre: string): { raiz: number; menor: boolean } {
  const m = /^([A-G])([#b]?)(m?)$/.exec(nombre);
  if (!m) throw new Error(`Acorde no válido: ${nombre}`);
  const alter = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return { raiz: (NOTAS[m[1]] + alter + 12) % 12, menor: m[3] === 'm' };
}

export interface NotaTocada {
  paso: number; // en corcheas desde el inicio del tema
  dur: number; // en corcheas
  midi: number;
}

/** Convierte la melodía escrita en notas con su duración. */
export function leerMelodia(texto: string): { notas: NotaTocada[]; pasos: number } {
  const fichas = texto.split(/\s+/).filter((f) => f && f !== '|');
  const notas: NotaTocada[] = [];
  fichas.forEach((f, paso) => {
    if (f === '-') {
      const ult = notas[notas.length - 1];
      if (ult && ult.paso + ult.dur === paso) ult.dur++;
    } else if (f !== '.') notas.push({ paso, dur: 1, midi: midi(f) });
  });
  return { notas, pasos: fichas.length };
}

// ---------- Reproductor ----------

const MIRAR_ADELANTE = 0.25; // segundos que se programan por adelantado
let actual: string | null = null;
let datos: { tema: Tema; notas: NotaTocada[]; pasos: number } | null = null;
let paso = 0;
let siguiente = 0;
let reloj: ReturnType<typeof setInterval> | null = null;
let salida: GainNode | null = null;
let pulso: PeriodicWave | null = null;
let ruido: AudioBuffer | null = null;

function preparar(c: AudioContext): void {
  if (salida) return;
  salida = c.createGain();
  salida.gain.value = 0.07;
  salida.connect(c.destination);
  // Onda de pulso al 25 % (el sonido típico de las consolas de 8 bits).
  const n = 32, real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
  pulso = c.createPeriodicWave(real, imag);
  ruido = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function tono(c: AudioContext, t: number, dur: number, f: number, vol: number, onda: 'pulso' | OscillatorType): void {
  const o = c.createOscillator();
  const g = c.createGain();
  if (onda === 'pulso' && pulso) o.setPeriodicWave(pulso);
  else o.type = onda === 'pulso' ? 'square' : onda;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.05));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(salida!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function golpe(c: AudioContext, t: number, tipo: string): void {
  if (tipo === 'k') {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(1.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(salida!);
    o.start(t);
    o.stop(t + 0.16);
    return;
  }
  if (!ruido) return;
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  s.buffer = ruido;
  f.type = 'highpass';
  f.frequency.value = tipo === 'h' ? 7000 : 1800;
  const dur = tipo === 'h' ? 0.03 : 0.12;
  g.gain.setValueAtTime(tipo === 'h' ? 0.25 : 0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(salida!);
  s.start(t);
  s.stop(t + dur + 0.01);
}

/** Programa todo lo que suena en la corchea `p` del tema. */
function tocarPaso(c: AudioContext, p: number, t: number, corchea: number): void {
  const { tema, notas } = datos!;
  for (const n of notas) if (n.paso === p) tono(c, t, n.dur * corchea * 0.95, frecuencia(n.midi), 0.5, tema.suave ? 'triangle' : 'pulso');
  const compas = Math.floor(p / 8), dentro = p % 8;
  const ac = tema.acordes[compas % tema.acordes.length];
  if (!ac) return;
  const { raiz, menor } = acorde(ac);
  const base = 36 + raiz; // octava 2
  const b = tema.bajo[dentro];
  if (b && b !== '.') {
    const nota = base + (b === 'Q' ? 7 : b === 'O' ? 12 : 0);
    tono(c, t, corchea * 0.9, frecuencia(nota), 0.9, 'triangle');
  }
  if (tema.arpegio) {
    const tonos = [0, menor ? 3 : 4, 7, 12];
    for (const sub of [0, 1]) {
      const k = (dentro * 2 + sub) % tonos.length;
      tono(c, t + (sub * corchea) / 2, corchea / 2, frecuencia(base + 24 + tonos[k]), 0.12, 'pulso');
    }
  }
  const g = tema.bateria?.[dentro];
  if (g && g !== '.') golpe(c, t, g);
}

function tic(): void {
  const c = contextoAudio();
  if (!c || !datos || c.state !== 'running') return;
  const corchea = 30 / datos.tema.bpm;
  if (siguiente < c.currentTime) siguiente = c.currentTime + 0.05;
  while (siguiente < c.currentTime + MIRAR_ADELANTE) {
    if (paso >= datos.pasos) {
      if (datos.tema.unaVez) return parar();
      paso = 0;
    }
    tocarPaso(c, paso, siguiente, corchea);
    paso++;
    siguiente += corchea;
  }
}

function parar(): void {
  if (reloj) clearInterval(reloj);
  reloj = null;
  datos = null;
}

/** Pone un tema (si ya sonaba, sigue sin cortarse). null = silencio. */
export function musica(nombre: string | null): void {
  if (nombre === actual && reloj) return;
  actual = nombre;
  parar();
  if (!nombre || !opciones().musica) return;
  const tema = buscarTema(nombre);
  const c = contextoAudio();
  if (!tema || !c) return;
  preparar(c);
  const { notas, pasos } = leerMelodia(tema.melodia);
  datos = { tema, notas, pasos };
  paso = 0;
  siguiente = 0;
  reloj = setInterval(tic, 50);
  tic();
}

/** Al activar o desactivar la música en Opciones. */
export function refrescarMusica(): void {
  const n = actual;
  actual = null;
  if (opciones().musica) musica(n);
  else parar();
  actual = n;
}

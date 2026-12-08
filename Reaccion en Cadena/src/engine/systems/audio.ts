// Efectos de sonido chiptune originales, generados con Web Audio (sin archivos externos).
// La música está en musica.ts y usa el mismo contexto de audio.
import { opciones } from './opciones.ts';

let ctx: AudioContext | null = null;
let volumen = 0.18;

/** Contexto de audio compartido (null si el navegador no tiene Web Audio). */
export function contextoAudio(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      // En segundo plano no suena nada (y el móvil gasta menos batería).
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.visibilityState === 'hidden') void ctx.suspend();
        else void ctx.resume();
      });
    }
    if (ctx.state === 'suspended' && document.visibilityState !== 'hidden') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Llamar en el primer toque o tecla: los navegadores no dejan sonar nada antes. */
export function desbloquearAudio(): void {
  contextoAudio();
}

type Onda = OscillatorType;

function nota(frec: number, inicio: number, dur: number, onda: Onda = 'square', vol = 1, frecFinal?: number): void {
  if (!opciones().efectos) return;
  const c = contextoAudio();
  if (!c) return;
  const t0 = c.currentTime + inicio;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = onda;
  osc.frequency.setValueAtTime(frec, t0);
  if (frecFinal) osc.frequency.exponentialRampToValueAtTime(frecFinal, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(volumen * vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const N = (semitonos: number) => 440 * Math.pow(2, semitonos / 12); // 0 = La4

export const sfx = {
  cursor: () => nota(N(7), 0, 0.04, 'square', 0.4),
  aceptar: () => { nota(N(12), 0, 0.05, 'square', 0.5); nota(N(19), 0.05, 0.07, 'square', 0.5); },
  cancelar: () => nota(N(0), 0, 0.08, 'square', 0.4, N(-5)),
  letra: () => nota(N(19), 0, 0.02, 'square', 0.15),
  paso: () => nota(120, 0, 0.03, 'triangle', 0.25),
  choque: () => nota(90, 0, 0.06, 'square', 0.35),
  /** Bip al acertar. */
  acierto: () => { nota(N(15), 0, 0.08, 'square', 0.7); nota(N(22), 0.08, 0.14, 'square', 0.7); },
  /** Zumbido al fallar. */
  fallo: () => { nota(110, 0, 0.32, 'sawtooth', 0.6, 70); nota(116, 0, 0.32, 'square', 0.3, 72); },
  /** Alarma de accidente (game over). */
  alarma: () => { for (let i = 0; i < 4; i++) { nota(N(10), i * 0.3, 0.15, 'square', 0.6); nota(N(5), i * 0.3 + 0.15, 0.15, 'square', 0.6); } },
  /** Fanfarria (misión superada / sello). */
  fanfarria: () => {
    [0, 4, 7, 12].forEach((s, i) => nota(N(3 + s), i * 0.1, 0.12, 'square', 0.6));
    nota(N(15), 0.42, 0.45, 'square', 0.6);
    nota(N(10), 0.42, 0.45, 'triangle', 0.6);
  },
  /** Golpe de cada letra del logo y destello final de la K. */
  bloque: () => nota(N(-12), 0, 0.06, 'triangle', 0.6, N(-19)),
  logo: () => { nota(N(12), 0, 0.08, 'square', 0.6); nota(N(19), 0.08, 0.08, 'square', 0.6); nota(N(24), 0.16, 0.3, 'square', 0.6); },
};

// Controles unificados: teclado + botones táctiles en pantalla.
// Cruceta = flechas/WASD · A = Z, Intro, Espacio · B = X, Esc, Retroceso.
import { desbloquearAudio } from './audio.ts';

export type Boton = 'arriba' | 'abajo' | 'izquierda' | 'derecha' | 'a' | 'b';

const TECLAS: Record<string, Boton> = {
  ArrowUp: 'arriba', KeyW: 'arriba',
  ArrowDown: 'abajo', KeyS: 'abajo',
  ArrowLeft: 'izquierda', KeyA: 'izquierda',
  ArrowRight: 'derecha', KeyD: 'derecha',
  KeyZ: 'a', Enter: 'a', Space: 'a', NumpadEnter: 'a',
  KeyX: 'b', Escape: 'b', Backspace: 'b',
};

const pulsado = new Set<Boton>();
const pendientes = new Map<Boton, number>();
let escuchaTexto: ((tecla: KeyboardEvent) => boolean) | null = null;

function bajar(b: Boton): void {
  desbloquearAudio();
  if (!pulsado.has(b)) pendientes.set(b, (pendientes.get(b) ?? 0) + 1);
  pulsado.add(b);
}

function subir(b: Boton): void {
  pulsado.delete(b);
}

export function iniciarControles(): void {
  window.addEventListener('keydown', (e) => {
    desbloquearAudio();
    if (escuchaTexto && escuchaTexto(e)) {
      e.preventDefault();
      return;
    }
    const b = TECLAS[e.code];
    if (!b) return;
    e.preventDefault();
    if (!e.repeat) bajar(b);
  });
  window.addEventListener('keyup', (e) => {
    const b = TECLAS[e.code];
    if (b) subir(b);
  });
  window.addEventListener('blur', () => pulsado.clear());
  window.addEventListener('pointerdown', () => desbloquearAudio());

  document.querySelectorAll<HTMLElement>('[data-boton]').forEach((el) => {
    const b = el.dataset.boton as Boton;
    const fuera = (e: PointerEvent) => { e.preventDefault(); el.classList.remove('activo'); subir(b); };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      el.classList.add('activo');
      bajar(b);
    });
    el.addEventListener('pointerup', fuera);
    el.addEventListener('pointercancel', fuera);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}

/** ¿Está el botón mantenido? (para andar) */
export function mantenido(b: Boton): boolean {
  return pulsado.has(b);
}

/** ¿Se ha pulsado el botón desde la última vez? Consume la pulsación. */
export function pulsa(b: Boton): boolean {
  const n = pendientes.get(b) ?? 0;
  if (n > 0) {
    pendientes.set(b, n - 1);
    return true;
  }
  return false;
}

/** Olvida las pulsaciones pendientes (al cambiar de escena). */
export function limpiarPulsaciones(): void {
  pendientes.clear();
}

/** Simula una pulsación (los toques en pantalla sobre menús usan esto). */
export function simularPulsacion(b: Boton): void {
  pendientes.set(b, (pendientes.get(b) ?? 0) + 1);
}

/** Permite a una escena leer letras del teclado (escribir el nombre). */
export function escucharTexto(f: ((e: KeyboardEvent) => boolean) | null): void {
  escuchaTexto = f;
}

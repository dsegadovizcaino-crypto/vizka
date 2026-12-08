// Arranque del juego: carga el contenido activo, crea Phaser y ajusta el escalado entero.
import Phaser from 'phaser';
import { contenidoActivo } from './contenido-activo.ts';
import { usarContenido } from './engine/contenido.ts';
import { forzarHoy } from './engine/systems/fechas.ts';
import { iniciarControles } from './engine/systems/input.ts';
import { ALTO, ANCHO } from './engine/ui/ui.ts';
import { Arranque } from './engine/scenes/Arranque.ts';
import { Titulo } from './engine/scenes/Titulo.ts';
import { Creacion } from './engine/scenes/Creacion.ts';
import { Mundo } from './engine/scenes/Mundo.ts';
import { Dialogo } from './engine/scenes/Dialogo.ts';
import { Pregunta } from './engine/scenes/Pregunta.ts';
import { TurnoNoche } from './engine/scenes/TurnoNoche.ts';
import { Ficha } from './engine/scenes/Ficha.ts';
import { MenuPausa } from './engine/scenes/MenuPausa.ts';
import { Practica } from './engine/scenes/Practica.ts';
import { Manual } from './engine/scenes/Manual.ts';
import { Opciones } from './engine/scenes/Opciones.ts';
import { Minijuego } from './engine/scenes/Minijuego.ts';
import { Juegos } from './engine/scenes/Juegos.ts';
import { Laboratorio } from './engine/scenes/Laboratorio.ts';
import { Cifras } from './engine/scenes/Cifras.ts';
import { Coleccionables } from './engine/scenes/Coleccionables.ts';
import { Expedientes } from './engine/scenes/Expedientes.ts';
import { Mecanica } from './engine/scenes/Mecanica.ts';
import { Creditos } from './engine/scenes/Creditos.ts';

usarContenido(contenidoActivo);
document.title = `${contenidoActivo.config.titulo} · VIZKA`;

// Para probar el repaso de otros días: ?dia=2026-12-10
forzarHoy(new URLSearchParams(location.search).get('dia'));

const tactil = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('tactil');
document.body.classList.toggle('tactil', tactil);

function zoomEntero(): number {
  let w = window.innerWidth;
  let h = window.innerHeight;
  if (tactil) {
    if (w > h) {
      // Horizontal: los controles van a los lados; el juego usa el hueco del centro.
      const izq = document.querySelector<HTMLElement>('.cruceta')?.offsetWidth ?? 0;
      const der = document.querySelector<HTMLElement>('.ab')?.offsetWidth ?? 0;
      w -= 2 * (Math.max(izq, der) + 20);
    } else h -= document.getElementById('mando')?.offsetHeight ?? 0;
  }
  const encaja = Math.min(w / ANCHO, h / ALTO);
  // Escalado entero (×2, ×3…) siempre que se pueda; en pantallas de móvil estrechas,
  // el mayor tamaño que quepa (si no, se vería a 1×, diminuto).
  return encaja >= 2 ? Math.floor(encaja) : Math.max(1, Math.floor(encaja * 100) / 100);
}

iniciarControles();

const juego = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#14141C',
  scale: { mode: Phaser.Scale.NONE, zoom: zoomEntero() },
  audio: { noAudio: true },
  scene: [Arranque, Titulo, Creacion, Mundo, Dialogo, Pregunta, TurnoNoche, Ficha, MenuPausa, Practica, Manual, Opciones, Minijuego, Juegos, Cifras, Coleccionables, Expedientes, Mecanica, Laboratorio, Creditos],
});

window.addEventListener('resize', () => juego.scale.setZoom(zoomEntero()));

// Versión publicada: se puede instalar y jugar sin conexión (el service worker lo crea scripts/pwa.ts).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
}

// Solo en desarrollo: acceso desde la consola para depurar (no va en la versión final).
if (import.meta.env.DEV) (window as unknown as { vizka: unknown }).vizka = juego;

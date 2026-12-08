// Exportar e importar archivos (GDD §4.5 y §9): la partida como .json para pasarla del
// ordenador al móvil, y el registro de respuestas como .csv para abrirlo en Excel.
import type { Pregunta } from '../tipos.ts';
import { esPartida, type Partida } from './save.ts';
import type { Evento } from './stats.ts';

/** CSV con ";" (lo que espera Excel en español) y BOM para que lea bien las tildes. */
export function csvEventos(eventos: Evento[], preguntas: Pregunta[]): string {
  const info = new Map(preguntas.map((p) => [p.id, p]));
  const celda = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const filas = [['fecha', 'pregunta', 'unidad', 'apartado', 'acierto', 'tiempo_ms', 'modo'].join(';')];
  for (const e of eventos) {
    const p = info.get(e.idPregunta);
    filas.push([e.fecha, e.idPregunta, p?.unidad ?? '', p?.apartado ?? '', e.acierto ? 1 : 0, e.tiempoMs, e.modo].map(celda).join(';'));
  }
  return '﻿' + filas.join('\r\n') + '\r\n';
}

/** Lee un archivo de partida exportado. Devuelve null si no es una partida válida. */
export function leerPartida(texto: string): Partida | null {
  try {
    const p = JSON.parse(texto.replace(/^﻿/, ''));
    return esPartida(p) ? p : null;
  } catch {
    return null;
  }
}

/** Descarga un archivo generado en el navegador. */
export function descargar(nombre: string, contenido: string, tipo: string): boolean {
  try {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch {
    return false;
  }
}

/** Abre el selector de archivos del sistema y devuelve el texto (null si se cancela). */
export function elegirArchivo(aceptar: string): Promise<string | null> {
  return new Promise((resolver) => {
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = aceptar;
      input.addEventListener('change', () => {
        const f = input.files?.[0];
        if (!f) return resolver(null);
        f.text().then(resolver, () => resolver(null));
      });
      input.addEventListener('cancel', () => resolver(null));
      input.click();
    } catch {
      resolver(null);
    }
  });
}

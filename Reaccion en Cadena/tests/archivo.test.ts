import { describe, expect, it } from 'vitest';
import { csvEventos, leerPartida } from '../src/engine/systems/archivo.ts';
import { partidaNueva } from '../src/engine/systems/save.ts';
import type { Pregunta } from '../src/engine/tipos.ts';

describe('Exportar e importar', () => {
  it('el CSV lleva cabecera, unidad y apartado, y se abre bien en Excel', () => {
    const preguntas = [{ id: 'UD1-1.1-001', unidad: 1, apartado: '1.1' }] as Pregunta[];
    const csv = csvEventos(
      [
        { fecha: '2026-12-05T10:00:00.000Z', idPregunta: 'UD1-1.1-001', acierto: true, tiempoMs: 4200, modo: 'historia' },
        { fecha: '2026-12-05T10:01:00.000Z', idPregunta: 'X;1', acierto: false, tiempoMs: 900, modo: 'noche' },
      ],
      preguntas,
    );
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const filas = csv.slice(1).trim().split('\r\n');
    expect(filas[0]).toBe('fecha;pregunta;unidad;apartado;acierto;tiempo_ms;modo');
    expect(filas[1]).toBe('2026-12-05T10:00:00.000Z;UD1-1.1-001;1;1.1;1;4200;historia');
    expect(filas[2]).toBe('2026-12-05T10:01:00.000Z;"X;1";;;0;900;noche');
  });

  it('importa una partida exportada y rechaza archivos que no lo son', () => {
    const p = partidaNueva('Dani', 0, false, { mapa: 'patio', x: 1, y: 1, dir: 'abajo' }, 10, '2026-12-05');
    expect(leerPartida(JSON.stringify(p))?.jugador.nombre).toBe('Dani');
    expect(leerPartida('\uFEFF' + JSON.stringify(p))).not.toBeNull();
    expect(leerPartida('{"hola": 1}')).toBeNull();
    expect(leerPartida('esto no es json')).toBeNull();
  });
});

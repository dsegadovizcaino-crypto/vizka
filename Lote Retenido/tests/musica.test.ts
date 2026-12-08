import { describe, expect, it } from 'vitest';
import { acorde, frecuencia, leerMelodia, midi, TEMAS } from '../src/engine/systems/musica.ts';

describe('Música', () => {
  it('lee notas y acordes', () => {
    expect(midi('C4')).toBe(60);
    expect(midi('A4')).toBe(69);
    expect(midi('Bb3')).toBe(58);
    expect(frecuencia(69)).toBeCloseTo(440);
    expect(acorde('F#m')).toEqual({ raiz: 6, menor: true });
    expect(acorde('Eb')).toEqual({ raiz: 3, menor: false });
  });

  it('las notas mantenidas suman duración', () => {
    const { notas, pasos } = leerMelodia('C5 - - . | E5 G5 - .');
    expect(pasos).toBe(8);
    expect(notas).toEqual([
      { paso: 0, dur: 3, midi: 72 },
      { paso: 4, dur: 1, midi: 76 },
      { paso: 5, dur: 2, midi: 79 },
    ]);
  });

  it('cada tema cuadra: 8 corcheas por compás y un acorde por compás', () => {
    for (const [nombre, t] of Object.entries(TEMAS)) {
      const { pasos } = leerMelodia(t.melodia);
      expect(pasos, nombre).toBe(t.acordes.length * 8);
      for (const c of t.melodia.split('|')) expect(c.trim().split(/\s+/).length, `${nombre}: ${c}`).toBe(8);
      expect(t.bajo.length, nombre).toBe(8);
      if (t.bateria) expect(t.bateria.length, nombre).toBe(8);
      t.acordes.forEach((a) => acorde(a));
    }
  });
});

describe('Música propia del Cartucho 03 (Fase I)', async () => {
  const { contenidoActivo } = await import('../src/contenido-activo.ts');
  const { buscarTema, erroresTema } = await import('../src/engine/systems/musica.ts');
  const propios = contenidoActivo.config.musica!;

  it('todos los temas propios están bien escritos', () => {
    expect(Object.keys(propios).length).toBeGreaterThanOrEqual(12);
    for (const [nombre, t] of Object.entries(propios)) expect(erroresTema(t), nombre).toEqual([]);
  });

  it('cada mapa tiene su tema propio y el jefe, el suyo', () => {
    const temas = { ...TEMAS, ...propios };
    const usados = Object.values(contenidoActivo.mapas).map((m) => m.musica!);
    expect(new Set(usados).size).toBe(usados.length);
    for (const n of usados) expect(propios[n], n).toBeDefined();
    expect(buscarTema('jefe', temas)).toBe(propios.jefe);
    expect(buscarTema('jefe', TEMAS)).toBe(TEMAS.combate); // sin tema «jefe», el del combate
    expect(buscarTema('no-existe', temas)).toBeNull();
  });

  it('el validador detecta un tema mal escrito', () => {
    expect(erroresTema({ bpm: 100, acordes: ['C', 'G'], bajo: 'R.', melodia: 'C5 - - | E5' }).length).toBeGreaterThan(0);
  });
});

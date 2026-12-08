import { describe, expect, it } from 'vitest';
import { elegirConCalculo, fugaTermica, nivelTemperatura, temperaturaTras } from '../src/engine/jefe.ts';

const j = { inicio: 40, maximo: 100, acierto: 10, fallo: 20 };

describe('jefe: barra de temperatura', () => {
  it('un acierto enfría, un fallo calienta, y nunca se sale de 0 y el máximo', () => {
    expect(temperaturaTras(40, true, j)).toBe(30);
    expect(temperaturaTras(40, false, j)).toBe(60);
    expect(temperaturaTras(5, true, j)).toBe(0);
    expect(temperaturaTras(95, false, j)).toBe(100);
  });
  it('tres fallos seguidos desde el inicio son fuga térmica', () => {
    let t = j.inicio;
    for (let k = 0; k < 3; k++) t = temperaturaTras(t, false, j);
    expect(fugaTermica(t, j)).toBe(true);
    expect(fugaTermica(80, j)).toBe(false);
  });
  it('el color de la barra sube con la temperatura', () => {
    expect([10, 60, 90].map((t) => nivelTemperatura(t, j))).toEqual(['frio', 'tibio', 'caliente']);
  });
  it('elige la mitad de cálculo y completa si faltan', () => {
    const c = Array.from({ length: 20 }, (_, i) => ({ tipo: i % 2 ? 'calculo' : 'concepto' }));
    const r = elegirConCalculo(c, 10, 5);
    expect(r).toHaveLength(10);
    expect(r.filter((p) => p.tipo === 'calculo')).toHaveLength(5);
    expect(elegirConCalculo(c.slice(0, 3), 10, 5)).toHaveLength(3);
  });
});

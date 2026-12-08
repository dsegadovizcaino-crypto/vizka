// Recalcula todas las preguntas de tipo «calculo» desde sus datos.
import { describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { numeroDeOpcion, revisarCalculo } from '../src/engine/validacion.ts';

const calculo = contenidoActivo.preguntas.filter((p) => p.tipo === 'calculo');

describe('preguntas de cálculo', () => {
  it('hay preguntas de cálculo y todas traen sus datos y su operación', () => {
    expect(calculo.length).toBeGreaterThanOrEqual(58); // 7 de la UD1 + 21 de la UD2 + 8 de la UD3 + 22 de la UD4
    for (const p of calculo) expect(p.calculo, p.id).toBeDefined();
  });

  it.each(calculo.map((p) => [p.id, p] as const))('%s: la correcta sale de los datos y ningún distractor da lo mismo', (_id, p) => {
    expect(revisarCalculo(p)).toEqual([]);
  });

  it('lee bien los números de las opciones', () => {
    expect(numeroDeOpcion('6,022 × 10²³')).toBeCloseTo(6.022e23, -20);
    expect(numeroDeOpcion('8,3 × 10⁻²⁵')).toBeCloseTo(8.3e-25, 30);
    expect(numeroDeOpcion('−248 K')).toBe(-248);
    expect(numeroDeOpcion('+6')).toBe(6);
    expect(numeroDeOpcion('Iónico (Δ = 3,2)')).toBe(3.2);
    expect(numeroDeOpcion('C₆H₁₂O₆')).toBeNull();
  });

  it('caza un distractor que da el mismo valor y una correcta mal calculada', () => {
    const base = { opciones: ['4 L', '4,0 L', '9 L', '1 L'], correcta: 0, calculo: { datos: { a: 2, b: 2 }, expr: 'a * b' } };
    expect(revisarCalculo(base)).toHaveLength(1);
    expect(revisarCalculo({ ...base, opciones: ['5 L', '6 L', '9 L', '1 L'] })[0]).toMatch(/los datos dan 4/);
    // Mismo número pero otra conclusión: vale (el distractor prueba la interpretación).
    expect(revisarCalculo({ ...base, opciones: ['Iónico (Δ = 4)', 'Covalente (Δ = 4)', 'Iónico (Δ = 8)', 'Iónico (Δ = 1)'] })).toEqual([]);
  });
});

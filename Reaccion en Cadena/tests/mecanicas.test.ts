import { describe, expect, it } from 'vitest';
import { contenidoActivo as c } from '../src/contenido-activo.ts';
import {
  casiIgual, colorValoracion, comprobarAjuste, comprobarBloque, contar, evaluar, formatear,
  lecturasMenisco, opcionesValoracion, pantallaCalculadora, resolverProblema,
} from '../src/engine/mecanicas.ts';
import { validar } from '../src/engine/validacion.ts';
import type { Contenido, MecAjustar, MecCalcular, MecValorar } from '../src/engine/tipos.ts';

const mec = <T>(tipo: string) => c.practicas.find((k) => k.mecanica?.tipo === tipo)!.mecanica as T;

describe('evaluador de fórmulas (calculadora y Calcular)', () => {
  it('respeta la prioridad de operaciones, paréntesis y potencias', () => {
    expect(evaluar('2+3*4')).toBe(14);
    expect(evaluar('(2+3)*4')).toBe(20);
    expect(evaluar('2^3^2')).toBe(512);
    expect(evaluar('-2^2')).toBe(-4);
    expect(evaluar('0,2×0,5×40')).toBeCloseTo(4);
    expect(evaluar('10÷4')).toBe(2.5);
  });
  it('admite notación E, log, ln y variables', () => {
    expect(evaluar('6,022E23/2')).toBeCloseTo(3.011e23);
    expect(evaluar('-log(1E-14)')).toBeCloseTo(14);
    expect(evaluar('ln(exp(2))')).toBeCloseTo(2);
    expect(evaluar('M*V*Mr', { M: 0.2, V: 0.5, Mr: 40 })).toBeCloseTo(4);
  });
  it('avisa de expresiones mal escritas', () => {
    expect(() => evaluar('2+')).toThrow();
    expect(() => evaluar('(2')).toThrow();
    expect(() => evaluar('x*2')).toThrow();
  });
  it('escribe los números a la española', () => {
    expect(formatear(0.1002, 4)).toBe('0,1002');
    expect(pantallaCalculadora(4)).toBe('4');
    expect(pantallaCalculadora(6.022e23)).toBe('6,022E23');
    expect(casiIgual(1.461, 1.46, 0.01)).toBe(true);
  });
});

describe('Calcular', () => {
  it('cada problema del contenido da el resultado marcado como correcto', () => {
    const m = mec<MecCalcular>('calcular');
    for (const r of m.rondas) {
      const ok = r.resultados.find((x) => x.ok)!;
      expect(casiIgual(resolverProblema(r, m.conversiones), ok.valor!, 0.02), r.enunciado).toBe(true);
    }
  });
});

describe('Construir', () => {
  it('distingue bloque correcto, fuera de orden y trampa', () => {
    const piezas = ['óxido', 'de', 'cobre', '(II)'];
    expect(comprobarBloque(piezas, 0, 'óxido')).toBe('ok');
    expect(comprobarBloque(piezas, 0, 'cobre')).toBe('orden');
    expect(comprobarBloque(piezas, 3, '(I)')).toBe('trampa');
  });
});

describe('Ajustar', () => {
  const m = mec<MecAjustar>('ajustar');
  const r = m.rondas[0];
  it('cuenta átomos multiplicando coeficiente por subíndice', () => {
    expect(contar(r.reactivos, [1, 2])).toEqual({ C: 1, H: 4, O: 4 });
  });
  it('detecta qué elemento no cuadra', () => {
    expect(comprobarAjuste(r.reactivos, r.productos, [1, 1, 1, 1])).toMatchObject({ ok: false, motivo: 'descuadre', elemento: 'H' });
  });
  it('pide los coeficientes mínimos', () => {
    expect(comprobarAjuste(r.reactivos, r.productos, [2, 4, 2, 4])).toMatchObject({ ok: false, motivo: 'simplificar', factor: 2 });
    expect(comprobarAjuste(r.reactivos, r.productos, [1, 2, 1, 2]).ok).toBe(true);
  });
  it('todas las soluciones del contenido están ajustadas', () => {
    for (const x of m.rondas) expect(comprobarAjuste(x.reactivos, x.productos, x.solucion).ok).toBe(true);
  });
  it('sirve también para electrones (semirreacciones)', () => {
    const ok = comprobarAjuste(
      [{ formula: 'Cu²⁺', atomos: { Cu: 1, 'e⁻': -2 } }, { formula: 'e⁻', atomos: { 'e⁻': 1 } }],
      [{ formula: 'Cu', atomos: { Cu: 1 } }], [1, 2, 1]);
    expect(ok.ok).toBe(true);
  });
});

describe('Valorar', () => {
  const m = mec<MecValorar>('valorar');
  it('el indicador vira en el punto final y se marca si te pasas', () => {
    expect(colorValoracion(5, 9.98, 0.05)).toBe('antes');
    expect(colorValoracion(9.6, 9.98, 0.05)).toBe('cerca');
    expect(colorValoracion(10.0, 9.98, 0.05)).toBe('viraje');
    expect(colorValoracion(10.2, 9.98, 0.05)).toBe('pasado');
  });
  it('la lectura correcta del menisco está entre las opciones', () => {
    const l = lecturasMenisco(10);
    expect(l.filter((x) => x.ok).map((x) => x.texto)).toEqual(['10,00 mL']);
    expect(new Set(l.map((x) => x.texto)).size).toBe(l.length);
  });
  it('con 0,2042 g de ftalato y 10,00 mL sale 0,1000 M', () => {
    const op = opcionesValoracion(m, { m: 0.2042, Mr: 204.2 }, 10);
    expect(op.find((o) => o.ok)!.texto).toBe('0,1000 M');
    expect(op.length).toBe(4);
  });
});

describe('validador de mecánicas', () => {
  it('detecta una ecuación mal ajustada y un resultado que no cuadra', () => {
    const roto = structuredClone(c) as Contenido;
    (roto.practicas.find((k) => k.mecanica?.tipo === 'ajustar')!.mecanica as MecAjustar).rondas[0].solucion = [1, 1, 1, 1];
    (roto.practicas.find((k) => k.mecanica?.tipo === 'calcular')!.mecanica as MecCalcular).rondas[0].resultados[0].valor = 99;
    const e = validar(roto).errores.join('\n');
    expect(e).toContain('no está ajustada');
    expect(e).toContain('la fórmula da');
  });
});

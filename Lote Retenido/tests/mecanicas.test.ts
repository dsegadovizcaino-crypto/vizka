import { describe, expect, it } from 'vitest';
import { contenidoActivo as c } from '../src/contenido-activo.ts';
import {
  casiIgual, colorValoracion, comprobarAjuste, comprobarBloque, contar, curvaMeseta, estadoMeseta, evaluar, formatear,
  lecturasMenisco, lecturasMeseta, opcionesValoracion, pantallaCalculadora, resolverProblema, tiemposMeseta,
  CRONO, duracionCrono, estadoCrono, MARCAS, nivelCrono, pasoMarca, relojCrono, resultadosCrono,
  ALINEAR, brillosIgualar, estadoAlinear, estadoIgualar, formatearConSigno, girarAnalizador, IGUALAR, opcionesLectura,
} from '../src/engine/mecanicas.ts';
import { validar } from '../src/engine/validacion.ts';
import type { Contenido, MecAjustar, MecCalcular, MecMedirCrono, MecMedirMeseta as MecMedir, MecValorar } from '../src/engine/tipos.ts';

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

// El Banco 1 no usa Ajustar ni Valorar (son de química): se prueba la lógica del motor con ejemplos propios.
const ajuste: MecAjustar = {
  tipo: 'ajustar',
  rondas: [{
    reactivos: [{ formula: 'CH₄', atomos: { C: 1, H: 4 } }, { formula: 'O₂', atomos: { O: 2 } }],
    productos: [{ formula: 'CO₂', atomos: { C: 1, O: 2 } }, { formula: 'H₂O', atomos: { H: 2, O: 1 } }],
    solucion: [1, 2, 1, 2], consejo: 'Cuenta los átomos.',
  }],
};
const valoracion = {
  tipo: 'valorar',
  calculo: {
    pregunta: '¿M?', expr: 'm*1000/(Mr*V)', unidad: 'M', decimales: 4,
    errores: [{ expr: 'm*1000/(Mr*V)*2', porque: 'a' }, { expr: 'm*1000/(Mr*V)/2', porque: 'b' }, { expr: 'm*100/(Mr*V)', porque: 'c' }],
  },
} as unknown as MecValorar;

describe('Ajustar', () => {
  const m = ajuste;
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
  const m = valoracion;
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

describe('Medir (meseta)', () => {
  const tubi = 'Mira la curva: la meseta empieza cuando rebota.';
  const m: MecMedir = {
    tipo: 'medir', modo: 'meseta', unidad: '°C', decimales: 1,
    porqueAntes: tubi, porqueSub: tubi, porqueTarde: tubi, porqueLectura: tubi,
    rondas: [
      { situacion: 'Enfrías un líquido con subenfriamiento.', T0: 20, Tm: 5, pendiente: -5, sub: 3, duracion: 4 },
      { situacion: 'Calientas un sólido: se funde.', T0: 100, Tm: 120, pendiente: 10, sub: 0, duracion: 3 },
    ],
  };
  const [enfriar, fundir] = m.rondas;
  it('calcula los instantes: llega a Tm, acaba el subenfriamiento y acaba la meseta', () => {
    expect(tiemposMeseta(enfriar)).toEqual({ t1: 3, t2: 3.6, t3: 3.6 + 0.6 + 4 });
    expect(tiemposMeseta(fundir).t1).toBeCloseTo(2);
    expect(tiemposMeseta(fundir).t2).toBeCloseTo(2);
  });
  it('la curva baja, se pasa de Tm, rebota y se queda plana', () => {
    expect(curvaMeseta(enfriar, 0)).toBe(20);
    expect(curvaMeseta(enfriar, 3)).toBeCloseTo(5);
    expect(curvaMeseta(enfriar, 3.6)).toBeCloseTo(2); // fondo: 3 °C por debajo de Tm
    expect(curvaMeseta(enfriar, 5)).toBe(5);
    expect(curvaMeseta(enfriar, 7)).toBe(5);
    expect(curvaMeseta(enfriar, 9)).toBeLessThan(5); // la meseta acabó
  });
  it('al calentar no hay subenfriamiento: sube, se queda plana en Tm y sigue subiendo', () => {
    expect(curvaMeseta(fundir, 1)).toBeCloseTo(110);
    expect(curvaMeseta(fundir, 4)).toBe(120);
    expect(curvaMeseta(fundir, 7)).toBeGreaterThan(120);
  });
  it('distingue antes, subenfriamiento, meseta y después', () => {
    expect(estadoMeseta(enfriar, 1)).toBe('antes');
    expect(estadoMeseta(enfriar, 3.3)).toBe('sub');
    expect(estadoMeseta(enfriar, 5)).toBe('meseta');
    expect(estadoMeseta(enfriar, 9)).toBe('despues');
    expect(estadoMeseta(fundir, 1)).toBe('antes');
    expect(estadoMeseta(fundir, 3)).toBe('meseta');
  });
  it('las lecturas tienen una sola correcta (Tm) y al menos 3 opciones distintas', () => {
    for (const r of m.rondas) {
      const l = lecturasMeseta(m, r);
      expect(l.filter((x) => x.ok)).toHaveLength(1);
      expect(l.find((x) => x.ok)!.texto).toBe(`${formatear(r.Tm, 1)} °C`);
      expect(new Set(l.map((x) => x.texto)).size).toBe(l.length);
      expect(l.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('el validador acepta una mecánica bien hecha y avisa de una mal hecha', () => {
    const con = structuredClone(c) as Contenido;
    const base = con.practicas[0];
    base.mecanica = structuredClone(m);
    expect(validar(con).errores.filter((e) => e.includes(base.id))).toEqual([]);
    const mal = base.mecanica as MecMedir;
    mal.rondas[0].pendiente = 5; // sube cuando debería bajar
    mal.rondas[1].duracion = 0.5; // meseta imposible de pulsar
    mal.porqueSub = '';
    const e = validar(con).errores.filter((x) => x.includes(base.id)).join(' | ');
    expect(e).toContain('no va de T0 hacia Tm');
    expect(e).toContain('menos de 1,5 s');
    expect(e).toContain('falta la explicación de Tubi');
  });
});

describe('Medir (cronómetro)', () => {
  const tubi = 'Pulsa justo cuando el nivel pasa por la marca.';
  const m: MecMedirCrono = {
    tipo: 'medir', modo: 'cronometro', unidad: 'mm²/s', decimales: 2, formula: 'ν = C·t',
    porqueAntes: tubi, porqueTarde: tubi, porqueResultado: tubi,
    rondas: [{ situacion: 'Un aceite baja por el capilar.', nombreConstante: 'C', constante: 0.1, unidadConstante: 'mm²/s²', t: 300 }],
  };
  const r = m.rondas[0];
  it('el nivel baja de la marca 1 a la marca 2 en el tiempo de paso', () => {
    expect(nivelCrono(pasoMarca('arriba'))).toBeCloseTo(MARCAS.arriba);
    expect(nivelCrono(pasoMarca('abajo'))).toBeCloseTo(MARCAS.abajo);
    expect(nivelCrono(0)).toBeLessThan(MARCAS.arriba);
    expect(nivelCrono(duracionCrono())).toBeGreaterThan(MARCAS.abajo);
    expect(pasoMarca('abajo') - pasoMarca('arriba')).toBeCloseTo(CRONO.paso);
  });
  it('distingue pulsar antes, a tiempo y tarde', () => {
    const a = pasoMarca('arriba');
    expect(estadoCrono(a - 0.5, 'arriba')).toBe('antes');
    expect(estadoCrono(a + 0.1, 'arriba')).toBe('ok');
    expect(estadoCrono(a + 0.5, 'arriba')).toBe('tarde');
    expect(estadoCrono(pasoMarca('abajo') - 0.2, 'abajo')).toBe('ok');
  });
  it('el cronómetro marca el tiempo real aunque la pantalla vaya acelerada', () => {
    expect(relojCrono(r, pasoMarca('arriba'), pasoMarca('abajo'))).toBe(300);
    expect(relojCrono(r, pasoMarca('arriba'), pasoMarca('arriba') + CRONO.paso / 2)).toBe(150);
  });
  it('el resultado correcto es constante × tiempo, con errores típicos distintos', () => {
    const l = resultadosCrono(m, r, 300);
    expect(l.filter((x) => x.ok)).toHaveLength(1);
    expect(l.find((x) => x.ok)!.texto).toBe(`${formatear(30, 2)} mm²/s`);
    expect(new Set(l.map((x) => x.texto)).size).toBe(l.length);
    expect(l.length).toBeGreaterThanOrEqual(3);
  });
  it('el validador acepta una mecánica bien hecha y avisa de una mal hecha', () => {
    const con = structuredClone(c) as Contenido;
    const base = con.practicas[0];
    base.mecanica = structuredClone(m);
    expect(validar(con).errores.filter((e) => e.includes(base.id))).toEqual([]);
    const mal = base.mecanica as MecMedirCrono;
    mal.rondas[0].t = 0;
    mal.porqueTarde = '';
    const e = validar(con).errores.filter((x) => x.includes(base.id)).join(' | ');
    expect(e).toContain('tiempo positivos');
    expect(e).toContain('falta la explicación de Tubi');
  });
});

describe('validador de mecánicas', () => {
  it('detecta un resultado que no cuadra', () => {
    const roto = structuredClone(c) as Contenido;
    (roto.practicas.find((k) => k.mecanica?.tipo === 'calcular')!.mecanica as MecCalcular).rondas[0].resultados[0].valor = 99;
    const e = validar(roto).errores.join('\n');
    expect(e).toContain('la fórmula da');
  });
});

describe('Evaluador: funciones trigonométricas en grados', () => {
  it('sen, cos, tan y sus inversas', () => {
    expect(evaluar('sen(30)')).toBeCloseTo(0.5, 10);
    expect(evaluar('cos(60)')).toBeCloseTo(0.5, 10);
    expect(evaluar('tan(45)')).toBeCloseTo(1, 10);
    expect(evaluar('asen(0,5)')).toBeCloseTo(30, 10);
    expect(evaluar('atan(1)')).toBeCloseTo(45, 10);
    // Ley de Snell: n1·sen(θ1) = n2·sen(θ2)
    expect(evaluar('asen(1 * sen(40) / 1,5)')).toBeCloseTo(25.37, 2);
  });
});

describe('Medir (alinear e igualar)', () => {
  it('alinear: primero la franja, luego el borde en la cruz (±1 px)', () => {
    expect(estadoAlinear(2, 0)).toBe('franja');
    expect(estadoAlinear(0, 12)).toBe('cruz');
    expect(estadoAlinear(0, -ALINEAR.tolerancia)).toBe('ok');
    expect(estadoAlinear(0, 0)).toBe('ok');
  });
  it('igualar: penumbra igual en el valor, falso claro a 90°, distinto en medio', () => {
    const b = brillosIgualar(13.3, 13.3);
    expect(b.izq).toBeCloseTo(b.der, 10);
    expect(b.izq).toBeLessThan(0.05);
    const c = brillosIgualar(13.3 + 90, 13.3);
    expect(c.izq).toBeCloseTo(c.der, 10);
    expect(c.izq).toBeGreaterThan(0.9);
    const d = brillosIgualar(20, 13.3);
    expect(Math.abs(d.izq - d.der)).toBeGreaterThan(0.05);
    expect(estadoIgualar(13.5, 13.3)).toBe('ok');
    expect(estadoIgualar(-76.5, 13.3)).toBe('claro');
    expect(estadoIgualar(5, 13.3)).toBe('desigual');
    // Se repite cada 180°: −24,13° es lo mismo que +155,87°
    expect(estadoIgualar(-24, -24.13)).toBe('ok');
  });
  it('el analizador no pasa de ±90° y avanza en pasos limpios', () => {
    expect(girarAnalizador(89, IGUALAR.pasoRapido)).toBe(90);
    expect(girarAnalizador(-89.5, -IGUALAR.paso)).toBe(-90);
    expect(girarAnalizador(0.1, 0.2)).toBe(0.3);
  });
  it('lecturas con signo y opciones con la buena primero, barajadas', () => {
    expect(formatearConSigno(8.64, 2)).toBe('+8,64');
    expect(formatearConSigno(-24.13, 2)).toBe('−24,13');
    expect(formatearConSigno(0, 1)).toBe('0,0');
    const ops = opcionesLectura({ opciones: ['bien', 'mal1', 'mal2'] }, () => 0.3);
    expect(ops.filter((o) => o.ok).map((o) => o.texto)).toEqual(['bien']);
    expect(ops).toHaveLength(3);
  });
});

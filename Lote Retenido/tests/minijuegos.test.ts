import { describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { baraja, cifraConseguida, cifrasNuevas, fichasFormula, flagCifra, flagFormula, flagMinijuego, formulasNuevas, huecoDeFicha, minijuegosPendientes, opcionesCaso, trozosPlantilla } from '../src/engine/minijuegos.ts';
import { usarContenido } from '../src/engine/contenido.ts';
import { nuevaPartida, partida, registrarRespuesta } from '../src/engine/partida.ts';
import { envolver } from '../src/engine/texto.ts';
import { validar } from '../src/engine/validacion.ts';
import type { Cifra, Contenido, MinijuegoElegir, Mision } from '../src/engine/tipos.ts';
import type { Evento } from '../src/engine/systems/stats.ts';

const ev = (id: string, acierto: boolean): Evento => ({ fecha: '2026-12-05T10:00:00Z', idPregunta: id, acierto, tiempoMs: 1000, modo: 'historia' });
const cifra: Cifra = { id: 'oro-x', unidad: 1, cifra: '50 L', texto: 'Inflamables', preguntas: ['P1', 'P2'] };

describe('minijuegos', () => {
  it('la baraja tiene dos cartas por pareja', () => {
    const b = baraja([{ a: 'A', b: '1' }, { a: 'B', b: '2' }]);
    expect(b).toHaveLength(4);
    expect(b.filter((c) => c.par === 0).map((c) => c.lado).sort()).toEqual(['a', 'b']);
  });

  it('cada caso muestra la correcta y como mucho 4 opciones', () => {
    const mj: MinijuegoElegir = {
      id: 'x', tipo: 'elegir', titulo: '', quien: 'tubi', intro: '', fin: '',
      opciones: ['a', 'b', 'c', 'd', 'e', 'f'],
      casos: [{ texto: 't', icono: 'bote', correcta: 'c', porque: '' }, { texto: 't', icono: 'bote', correcta: 'x', opciones: ['x', 'y'], porque: '' }],
    };
    for (let k = 0; k < 20; k++) {
      const o = opcionesCaso(mj, 0);
      expect(o).toHaveLength(4);
      expect(o).toContain('c');
      expect(new Set(o).size).toBe(4);
    }
    expect(opcionesCaso(mj, 1).sort()).toEqual(['x', 'y']);
  });

  it('los minijuegos superados no se repiten (salvo al repasar)', () => {
    const mj = (id: string): MinijuegoElegir => ({ id, tipo: 'elegir', titulo: '', quien: 'tubi', intro: '', fin: '', casos: [] });
    const c = { ...(contenidoActivo as Contenido), minijuegos: [mj('a'), mj('b')] };
    const m = { id: 'X', nombre: '', preguntas: {}, minijuegos: ['a', 'b'] } as Mision;
    expect(minijuegosPendientes(c, m, {})).toEqual(m.minijuegos);
    const flags = { [flagMinijuego(m.minijuegos![0])]: true };
    expect(minijuegosPendientes(c, m, flags)).toEqual(m.minijuegos!.slice(1));
    expect(minijuegosPendientes(c, m, flags, true)).toEqual(m.minijuegos);
  });
});

describe('Cifras de Oro', () => {
  it('se gana con 3 aciertos seguidos de sus preguntas', () => {
    expect(cifraConseguida(cifra, [ev('P1', true), ev('P2', true)])).toBe(false);
    expect(cifraConseguida(cifra, [ev('P1', true), ev('OTRA', false), ev('P2', true), ev('P1', true)])).toBe(true);
    expect(cifraConseguida(cifra, [ev('P1', true), ev('P2', false), ev('P1', true), ev('P1', true)])).toBe(false);
  });

  it('solo avisa una vez de cada cifra', () => {
    const c = { cifras: [cifra] } as unknown as Contenido;
    const eventos = [ev('P1', true), ev('P1', true), ev('P2', true)];
    expect(cifrasNuevas(c, 'P2', eventos, {}).map((x) => x.id)).toEqual(['oro-x']);
    expect(cifrasNuevas(c, 'P2', eventos, { [flagCifra('oro-x')]: true })).toEqual([]);
    expect(cifrasNuevas(c, 'OTRA', eventos, {})).toEqual([]);
  });
});

describe('contenido de minijuegos y cifras', () => {
  it('pasa el validador', () => {
    const inf = validar(contenidoActivo as Contenido);
    expect(inf.errores.filter((e) => e.startsWith('Minijuego') || e.startsWith('Cifra') || e.includes('minijuego'))).toEqual([]);
  });

  it('el validador detecta un minijuego roto', () => {
    const c = { ...(contenidoActivo as Contenido) };
    c.minijuegos = [{ id: 'roto', tipo: 'ordenar', titulo: '', quien: 'nadie', intro: '', fin: '', pasos: [{ texto: 'x', porque: '' }] }];
    const errores = validar(c).errores.join('\n');
    expect(errores).toContain('personaje que no existe');
    expect(errores).toContain('de 2 a 6 pasos');
  });
});

describe('minijuegos nuevos (Fase G): clasificar, fórmula e intruso', () => {
  const c = contenidoActivo as Contenido;

  it('cada misión de los seis bancos tiene al menos 2 minijuegos', () => {
    for (const m of c.niveles.misiones.filter((x) => x.id.startsWith('M'))) expect(m.minijuegos?.length ?? 0, m.id).toBeGreaterThanOrEqual(2);
  });

  it('hay de los tres tipos nuevos, repartidos por los bancos', () => {
    const tipos = (t: string) => (c.minijuegos ?? []).filter((m) => m.tipo === t).length;
    expect(tipos('clasificar')).toBeGreaterThanOrEqual(6);
    expect(tipos('formula')).toBeGreaterThanOrEqual(6);
    expect(tipos('intruso')).toBeGreaterThanOrEqual(6);
  });

  it('fórmula: la ficha va al primer hueco libre que la pide (da igual el orden de C · t)', () => {
    const huecos = ['C', 't'];
    expect(huecoDeFicha(huecos, [false, false], 't')).toBe(1);
    expect(huecoDeFicha(huecos, [false, true], 'C')).toBe(0);
    expect(huecoDeFicha(huecos, [true, false], 'C')).toBe(-1); // ya está puesto
    expect(huecoDeFicha(huecos, [false, false], 'V')).toBe(-1); // señuelo
    // fichas repetidas: «T» dos veces va a los dos huecos
    expect(huecoDeFicha(['T', 'T'], [true, false], 'T')).toBe(1);
  });

  it('fórmula: la plantilla se parte en texto y huecos, y las fichas son huecos + señuelos', () => {
    expect(trozosPlantilla('ΔT = _ · _')).toEqual(['ΔT = ', 0, ' · ', 1]);
    expect(trozosPlantilla('_ / _')).toEqual([0, ' / ', 1]);
    const f = { nombre: 'x', plantilla: 'ν = _ · _', huecos: ['C', 't'], senuelos: ['η'], porque: '' };
    expect(fichasFormula(f).sort()).toEqual(['C', 't', 'η'].sort());
  });

  it('cada fórmula del contenido se puede completar con sus fichas', () => {
    for (const mj of c.minijuegos ?? []) {
      if (mj.tipo !== 'formula') continue;
      for (const f of mj.formulas) {
        const llenos = f.huecos.map(() => false);
        for (const t of barajarFijo([...f.huecos])) {
          const h = huecoDeFicha(f.huecos, llenos, t);
          expect(h, `${mj.id} ${f.plantilla} ${t}`).toBeGreaterThanOrEqual(0);
          llenos[h] = true;
        }
        for (const s of f.senuelos) expect(huecoDeFicha(f.huecos, f.huecos.map(() => false), s)).toBe(-1);
      }
    }
  });

  it('el validador detecta minijuegos nuevos rotos', () => {
    const roto = { ...(contenidoActivo as Contenido) };
    roto.minijuegos = [
      { id: 'c1', tipo: 'clasificar', titulo: '', quien: 'tubi', intro: '', fin: '', grupos: ['A', 'B'], items: [{ texto: 'x', grupo: 5, porque: '' }] },
      { id: 'f1', tipo: 'formula', titulo: '', quien: 'tubi', intro: '', fin: '', formulas: [{ nombre: 'n', plantilla: 'x = _ · _', huecos: ['a'], senuelos: ['a'], porque: '' }] },
      { id: 'i1', tipo: 'intruso', titulo: '', quien: 'tubi', intro: '', fin: '', rondas: [{ items: ['a', 'b', 'c'], intruso: 'z', porque: '' }] },
    ];
    const e = validar(roto).errores.join('\n');
    expect(e).toContain('cubeta que no existe');
    expect(e).toContain('de 4 a 8 tarjetas');
    expect(e).toContain('tiene 2 huecos y 1 fichas');
    expect(e).toContain('también es la respuesta');
    expect(e).toContain('4 tarjetas distintas');
    expect(e).toContain('no está entre las tarjetas');
  });
});

/** Orden al revés (determinista) para probar que el orden de las fichas no importa. */
function barajarFijo<T>(a: T[]): T[] {
  return a.reverse();
}

describe('Fórmulas de Oro y Expedientes (Fase H)', () => {
  const c = contenidoActivo;
  it('las fórmulas se ganan como las cifras y avisan una vez, con su propia marca', () => {
    const f = { id: 'f-x', unidad: 2, formula: 'ρ = m / V', texto: 'Densidad', preguntas: ['P1', 'P2'] };
    const cont = { formulas: [f] } as unknown as Contenido;
    const eventos = [ev('P1', true), ev('P2', true), ev('P2', true)];
    expect(formulasNuevas(cont, 'P2', eventos, {}).map((x) => x.id)).toEqual(['f-x']);
    expect(formulasNuevas(cont, 'P2', eventos, { [flagFormula('f-x')]: true })).toEqual([]);
    expect(flagFormula('f-x')).not.toBe(flagCifra('f-x'));
  });

  it('registrarRespuesta avisa de la fórmula ganada', () => {
    usarContenido(c);
    nuevaPartida('Prueba', 0, false);
    const f = c.formulas!.find((x) => x.preguntas.length === 1)!;
    const p = c.preguntas.find((q) => q.id === f.preguntas[0])!;
    registrarRespuesta(p, true, 1000, 'entrenamiento');
    registrarRespuesta(p, true, 1000, 'entrenamiento');
    const oro = registrarRespuesta(p, true, 1000, 'entrenamiento');
    expect(oro).toContainEqual({ titulo: '¡Fórmula de Oro!', valor: f.formula });
    expect(partida().flags[flagFormula(f.id)]).toBe(true);
  });

  it('hay Fórmulas de Oro de la UD2 a la UD6 (GDD §8), todas con preguntas', () => {
    const fs = c.formulas!;
    expect(fs.length).toBeGreaterThanOrEqual(40);
    for (const u of [2, 3, 4, 5, 6]) expect(fs.some((x) => x.unidad === u), `UD${u}`).toBe(true);
    for (const x of fs) expect(x.preguntas.length, x.id).toBeGreaterThan(0);
  });

  it('los 11 expedientes del GDD §7 (y el E12 de la formazina) caben en pantalla y se abren con una misión', () => {
    const es = c.expedientes!;
    expect(es.map((x) => x.id)).toEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11', 'E12']);
    for (const x of es) {
      expect(x.si, x.id).toMatch(/^mision:M\d\.\d$/);
      for (const t of [x.temario, x.juego]) expect(envolver(t, 36).length, x.id).toBeLessThanOrEqual(3);
    }
  });

  it('el validador avisa de una fórmula demasiado larga o un expediente de 4 líneas', () => {
    const malo = {
      ...c,
      formulas: [{ id: 'f-l', unidad: 2, formula: 'x'.repeat(30), texto: 'Algo', preguntas: [c.preguntas[0].id] }],
      expedientes: [{ id: 'E99', titulo: 'Largo', temario: 'palabra '.repeat(30), juego: 'Bien.', si: 'mision:M1.1' }],
    } as Contenido;
    const r = validar(malo);
    expect(r.errores.some((e) => e.includes('Fórmula f-l') && e.includes('caracteres'))).toBe(true);
    expect(r.errores.some((e) => e.includes('Expediente E99') && e.includes('líneas'))).toBe(true);
  });
});

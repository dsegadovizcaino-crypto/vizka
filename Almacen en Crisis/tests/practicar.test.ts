import { beforeEach, describe, expect, it } from 'vitest';
import { contenidoActivo as c } from '../src/contenido-activo.ts';
import { usarContenido } from '../src/engine/contenido.ts';
import { conceptosPendientes, destinosRonda, ensenada, Racha, siguienteObjeto } from '../src/engine/practicar.ts';
import { marcarFicha, nuevaPartida, preguntaEnsenada } from '../src/engine/partida.ts';
import { validar } from '../src/engine/validacion.ts';

const m0 = c.niveles.misiones.find((m) => m.id === 'M0')!;

describe('aprender haciendo', () => {
  beforeEach(() => {
    usarContenido(c);
    nuevaPartida('Prueba', 0, false);
  });

  it('la misión M0 se practica antes de preguntar', () => {
    expect(m0.practica?.length).toBeGreaterThan(0);
    expect(conceptosPendientes(c, m0, [])).toEqual(m0.practica);
    expect(conceptosPendientes(c, m0, [m0.practica![0]])).not.toContain(m0.practica![0]);
    expect(conceptosPendientes(c, m0, [...m0.practica!], true)).toEqual(m0.practica);
  });

  it('nunca pregunta algo no practicado; tras dominar el concepto, sí', () => {
    const con = c.practicas.find((x) => x.id === m0.practica![0])!;
    const id = con.preguntas[0];
    expect(preguntaEnsenada(id)).toBe(false);
    marcarFicha(con.id);
    expect(preguntaEnsenada(id)).toBe(true);
    expect(ensenada(c, id, [])).toBe(false);
  });

  it('todas las preguntas de la UD1 a la UD5 las enseña exactamente un concepto', () => {
    for (const p of c.preguntas.filter((x) => x.unidad <= 5)) {
      expect(c.practicas.filter((k) => k.preguntas.includes(p.id)).length, p.id).toBe(1);
    }
  });

  it('todas las misiones de las Zonas 1 a 5 se practican antes de preguntar (salvo las pre-auditorías)', () => {
    for (const m of c.niveles.misiones.filter((x) => /^M[0-5]/.test(x.id))) {
      expect(m.practica?.length, m.id).toBeGreaterThan(0);
      const ensena = new Set(m.practica!.flatMap((id) => c.practicas.find((k) => k.id === id)!.preguntas));
      for (const id of m.preguntas.ids ?? []) expect(ensena.has(id), `${m.id} ${id}`).toBe(true);
    }
  });

  it('cada apartado de las 5 unidades se practica (por concepto o por sus preguntas)', () => {
    const practicada = new Set(c.practicas.flatMap((k) => k.preguntas));
    for (const u of [1, 2, 3, 4, 5]) {
      for (const a of c.config.unidades[u - 1].apartados) {
        const ok = c.practicas.some((k) => k.unidad === u && k.apartado === a.id) ||
          c.preguntas.some((p) => p.unidad === u && p.apartado === a.id && practicada.has(p.id));
        expect(ok, `UD${u} ${a.id}`).toBe(true);
      }
    }
  });

  it('hacen falta 3 aciertos SEGUIDOS; un fallo reinicia la racha', () => {
    const r = new Racha(3);
    expect(r.anotar(true)).toBe(false);
    expect(r.anotar(true)).toBe(false);
    expect(r.anotar(false)).toBe(false);
    expect(r.actual).toBe(0);
    r.anotar(true);
    r.anotar(true);
    expect(r.anotar(true)).toBe(true);
  });

  it('para dominar un concepto hay que colocar bien TODOS sus objetos', () => {
    const r = new Racha(3, 4);
    expect(r.anotar(true, 0)).toBe(false);
    expect(r.anotar(true, 1)).toBe(false);
    expect(r.anotar(true, 2)).toBe(false); // 3 seguidos, pero falta el objeto 3
    expect(r.anotar(true, 3)).toBe(true);
  });

  it('primero salen los objetos que aún no se han hecho', () => {
    const con = c.practicas[0];
    const hechos = new Set([1, 2]);
    for (let k = 0; k < 20; k++) expect(hechos.has(siguienteObjeto(con, 0, Math.random, hechos))).toBe(false);
  });

  it('cada ronda incluye el destino correcto, sin repetir el objeto anterior', () => {
    for (const con of c.practicas) {
      for (let k = 0; k < 20; k++) {
        const i = siguienteObjeto(con, 0);
        expect(i).not.toBe(0);
        const ronda = destinosRonda(con, i);
        expect(ronda).toContain(con.objetos[i].destino);
        expect(ronda.length).toBeLessThanOrEqual(4);
        expect(new Set(ronda).size).toBe(ronda.length);
      }
    }
  });

  it('el validador avisa si una misión con práctica pregunta algo sin practicar', () => {
    const otra = { ...c, practicas: c.practicas.map((x, i) => (i === 0 ? { ...x, preguntas: x.preguntas.slice(1) } : x)) };
    expect(validar(otra).errores.some((e) => e.includes('sin practicar antes'))).toBe(true);
  });

  it('ningún texto de práctica es un bloque largo', () => {
    expect(validar(c).errores).toEqual([]);
    for (const con of c.practicas) expect(con.ficha.lineas.length).toBeLessThanOrEqual(4);
  });
});

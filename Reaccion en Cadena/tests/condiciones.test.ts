import { beforeEach, describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { usarContenido } from '../src/engine/contenido.ts';
import { completarMision, cumple, leerCartel, nuevaPartida, partida } from '../src/engine/partida.ts';

describe('condiciones de diálogos y puertas', () => {
  beforeEach(() => {
    usarContenido(contenidoActivo);
    nuevaPartida('Prueba', 0, false);
  });

  it('misiones, negación y "&"', () => {
    expect(cumple('mision:E1')).toBe(false);
    expect(cumple('!mision:E1')).toBe(true);
    completarMision('E1', 2, true);
    expect(cumple('mision:E1&!mision:E2')).toBe(true);
    expect(cumple('mision:E1&mision:E2')).toBe(false);
  });

  it('carteles leídos por prefijo', () => {
    for (const f of ['fallo_a', 'fallo_b', 'otro']) leerCartel(f);
    expect(cumple('leidos:fallo_:2')).toBe(true);
    expect(cumple('leidos:fallo_:3')).toBe(false);
    expect(cumple('!leidos:fallo_:8')).toBe(true);
  });

  it('la Zona 1 se abre tras hablar con Ferrer, la Zona 2 con el sello 1 y la Zona 3 con el sello 2, la Zona 4 con el sello 3 y la Zona 5 con el sello 4', () => {
    const conDestino = contenidoActivo.mapas.explanada.puertas.filter((p) => p.destino);
    expect(conDestino.map((p) => p.destino!.mapa).sort()).toEqual(['lab_control', 'lab_control', 'lab_disoluciones', 'lab_inorganica', 'lab_organica', 'lab_reacciones', 'torre_reactor', 'torre_reactor']);
    const z1 = conDestino.find((p) => p.destino!.mapa === 'lab_inorganica')!;
    const z2 = conDestino.find((p) => p.destino!.mapa === 'lab_organica')!;
    expect(cumple(z1.si)).toBe(false);
    partida().flags.ferrer_presentado = true;
    expect(cumple(z1.si)).toBe(true);
    expect(cumple(z2.si)).toBe(false);
    partida().flags.sello_1 = true;
    expect(cumple(z2.si)).toBe(true);
    const z3 = conDestino.find((p) => p.destino!.mapa === 'lab_disoluciones')!;
    expect(cumple(z3.si)).toBe(false);
    partida().flags.sello_2 = true;
    expect(cumple(z3.si)).toBe(true);
    const z4 = conDestino.find((p) => p.destino!.mapa === 'lab_reacciones')!;
    expect(cumple(z4.si)).toBe(false);
    partida().flags.sello_3 = true;
    expect(cumple(z4.si)).toBe(true);
    const z5 = conDestino.filter((p) => p.destino!.mapa === 'lab_control');
    expect(z5.every((p) => !cumple(p.si))).toBe(true);
    partida().flags.sello_4 = true;
    expect(z5.every((p) => cumple(p.si))).toBe(true);
    const torre = conDestino.filter((p) => p.destino!.mapa === 'torre_reactor');
    expect(torre.every((p) => !cumple(p.si))).toBe(true);
    partida().flags.sello_5 = true;
    expect(torre.every((p) => cumple(p.si))).toBe(true);
  });

  it('el Dr. Ferrer cambia de diálogo al presentarse y al ganar el Sello de Análisis', () => {
    const ferrer = contenidoActivo.mapas.explanada.npcs.find((n) => n.id === 'ferrer')!;
    const dialogo = () => ferrer.dialogos.find((d) => cumple(d.si))!.id;
    expect(dialogo()).toBe('ferrer_intro');
    partida().flags.ferrer_presentado = true;
    expect(dialogo()).toBe('ferrer_espera');
    partida().flags.sello_1 = true;
    expect(dialogo()).toBe('ferrer_sello1');
    partida().flags.sello_2 = true;
    expect(dialogo()).toBe('ferrer_sello2');
    partida().flags.sello_3 = true;
    expect(dialogo()).toBe('ferrer_sello3');
    partida().flags.sello_4 = true;
    expect(dialogo()).toBe('ferrer_sello4');
    partida().flags.sello_5 = true;
    expect(dialogo()).toBe('ferrer_sello5');
    partida().flags.jefe_vencido = true;
    expect(dialogo()).toBe('ferrer_jefe');
  });

  it('los puestos de la Zona 1 se abren en orden', () => {
    const lab = contenidoActivo.mapas.lab_inorganica;
    const cerrado = (d: string) => {
      const o = lab.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    expect(cerrado('est_m11')).toBe(true);
    partida().flags.z1_intro = true;
    expect(cerrado('est_m11')).toBe(false);
    expect(cerrado('est_m12')).toBe(true);
    completarMision('M1.1', 2, true);
    expect(cerrado('est_m12')).toBe(false);
    expect(cerrado('est_m13')).toBe(true);
  });

  it('Nuria guía la investigación y Montero aparece al terminar la M1.7', () => {
    const lab = contenidoActivo.mapas.lab_inorganica;
    const nuria = lab.npcs.find((n) => n.id === 'nuria')!;
    const montero = lab.npcs.find((n) => n.id === 'montero')!;
    const dNuria = () => nuria.dialogos.find((d) => cumple(d.si))!.id;
    expect(dNuria()).toBe('nuria_z1_intro');
    partida().flags.z1_intro = true;
    expect(dNuria()).toBe('nuria_z1_m11');
    expect(cumple(montero.si)).toBe(false);
    for (let k = 1; k <= 7; k++) completarMision(`M1.${k}`, 2, true);
    expect(dNuria()).toBe('nuria_z1_montero');
    expect(cumple(montero.si)).toBe(true);
    partida().flags.sello_1 = true;
    expect(dNuria()).toBe('nuria_z1_fin');
  });

  it('los puestos de la Zona 2 se abren en orden y Óscar guía hasta Montero', () => {
    const lab = contenidoActivo.mapas.lab_organica;
    const cerrado = (d: string) => {
      const o = lab.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    const oscar = lab.npcs.find((n) => n.id === 'oscar')!;
    const montero = lab.npcs.find((n) => n.id === 'montero')!;
    const dOscar = () => oscar.dialogos.find((d) => cumple(d.si))!.id;
    expect(cerrado('est_m21')).toBe(true);
    expect(dOscar()).toBe('oscar_z2_intro');
    partida().flags.z2_intro = true;
    expect(cerrado('est_m21')).toBe(false);
    expect(cerrado('est_m22')).toBe(true);
    expect(dOscar()).toBe('oscar_z2_m21');
    completarMision('M2.1', 2, true);
    expect(cerrado('est_m22')).toBe(false);
    expect(dOscar()).toBe('oscar_z2_m22');
    for (let k = 2; k <= 5; k++) completarMision(`M2.${k}`, 2, true);
    expect(dOscar()).toBe('oscar_z2_montero');
    expect(cumple(montero.si)).toBe(true);
    partida().flags.sello_2 = true;
    expect(dOscar()).toBe('oscar_z2_fin');
  });

  it('los puestos de la Zona 3 se abren en orden y Bea guía hasta Montero', () => {
    const lab = contenidoActivo.mapas.lab_disoluciones;
    const cerrado = (d: string) => {
      const o = lab.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    const bea = lab.npcs.find((n) => n.id === 'bea')!;
    const montero = lab.npcs.find((n) => n.id === 'montero')!;
    const dBea = () => bea.dialogos.find((d) => cumple(d.si))!.id;
    expect(cerrado('est_m31')).toBe(true);
    expect(dBea()).toBe('bea_z3_intro');
    partida().flags.z3_intro = true;
    expect(cerrado('est_m31')).toBe(false);
    expect(cerrado('est_m32')).toBe(true);
    expect(dBea()).toBe('bea_z3_m31');
    completarMision('M3.1', 2, true);
    expect(cerrado('est_m32')).toBe(false);
    expect(dBea()).toBe('bea_z3_m32');
    for (let k = 2; k <= 9; k++) completarMision(`M3.${k}`, 2, true);
    expect(dBea()).toBe('bea_z3_montero');
    expect(cumple(montero.si)).toBe(true);
    partida().flags.sello_3 = true;
    expect(dBea()).toBe('bea_z3_fin');
  });

  it('los puestos de la Zona 4 se abren en orden y Víctor guía hasta Montero', () => {
    const lab = contenidoActivo.mapas.lab_reacciones;
    const cerrado = (d: string) => {
      const o = lab.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    const victor = lab.npcs.find((n) => n.id === 'victor')!;
    const montero = lab.npcs.find((n) => n.id === 'montero')!;
    const dVictor = () => victor.dialogos.find((d) => cumple(d.si))!.id;
    expect(cerrado('est_m41')).toBe(true);
    expect(dVictor()).toBe('victor_z4_intro');
    partida().flags.z4_intro = true;
    expect(cerrado('est_m41')).toBe(false);
    expect(cerrado('est_m42')).toBe(true);
    expect(dVictor()).toBe('victor_z4_m41');
    completarMision('M4.1', 2, true);
    expect(cerrado('est_m42')).toBe(false);
    expect(dVictor()).toBe('victor_z4_m42');
    for (let k = 2; k <= 4; k++) completarMision(`M4.${k}`, 2, true);
    expect(dVictor()).toBe('victor_z4_montero');
    expect(cumple(montero.si)).toBe(true);
    partida().flags.sello_4 = true;
    expect(dVictor()).toBe('victor_z4_fin');
  });

  it('los puestos de la Zona 5 se abren en orden y Ramón guía hasta Montero', () => {
    const lab = contenidoActivo.mapas.lab_control;
    const cerrado = (d: string) => {
      const o = lab.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    const ramon = lab.npcs.find((n) => n.id === 'ramon')!;
    const montero = lab.npcs.find((n) => n.id === 'montero')!;
    const dRamon = () => ramon.dialogos.find((d) => cumple(d.si))!.id;
    expect(cerrado('est_m51')).toBe(true);
    expect(dRamon()).toBe('ramon_z5_intro');
    partida().flags.z5_intro = true;
    expect(cerrado('est_m51')).toBe(false);
    expect(cerrado('est_m52')).toBe(true);
    expect(dRamon()).toBe('ramon_z5_m51');
    completarMision('M5.1', 2, true);
    expect(cerrado('est_m52')).toBe(false);
    expect(dRamon()).toBe('ramon_z5_m52');
    for (let k = 2; k <= 4; k++) completarMision(`M5.${k}`, 2, true);
    expect(dRamon()).toBe('ramon_z5_montero');
    expect(cumple(montero.si)).toBe(true);
    partida().flags.sello_5 = true;
    expect(dRamon()).toBe('ramon_z5_fin');
  });

  it('en la torre: tres pistas, luego R1, R2, la inspección de Montero y la victoria', () => {
    const torre = contenidoActivo.mapas.torre_reactor;
    const cerrado = (d: string) => {
      const o = torre.carteles.find((x) => x.dialogo === d)!;
      return !!o.alternativa && cumple(o.alternativa.si);
    };
    const montero = torre.npcs.find((n) => n.id === 'montero')!;
    const dMontero = () => montero.dialogos.find((d) => cumple(d.si))!.id;
    expect(cerrado('est_r1')).toBe(true);
    expect(dMontero()).toBe('montero_torre_intro');
    for (const p of ['pista_bomba', 'pista_reactivo', 'pista_intercambiador']) leerCartel(p);
    expect(cerrado('est_r1')).toBe(false);
    expect(cerrado('est_r2')).toBe(true);
    expect(dMontero()).toBe('montero_r1');
    completarMision('R1', 2, true);
    expect(cerrado('est_r2')).toBe(false);
    expect(dMontero()).toBe('montero_r2');
    completarMision('R2', 2, true);
    expect(dMontero()).toBe('montero_r3');
    completarMision('R3', 30, true);
    partida().flags.jefe_vencido = true;
    expect(dMontero()).toBe('montero_torre_fin');
  });
});

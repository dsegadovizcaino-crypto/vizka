import { beforeEach, describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { usarContenido } from '../src/engine/contenido.ts';
import { completarMision, cumple, leerCartel, nuevaPartida, partida } from '../src/engine/partida.ts';
import { SOLIDOS } from '../src/art/tiles.ts';

describe('condiciones de diálogos y puertas', () => {
  beforeEach(() => {
    usarContenido(contenidoActivo);
    nuevaPartida('Prueba', 0, false);
  });

  it('misiones, negación y "&"', () => {
    expect(cumple('mision:M1.1')).toBe(false);
    expect(cumple('!mision:M1.1')).toBe(true);
    completarMision('M1.1', 2, true);
    expect(cumple('mision:M1.1&!mision:M1.2')).toBe(true);
    expect(cumple('mision:M1.1&mision:M1.2')).toBe(false);
  });

  it('carteles leídos por prefijo', () => {
    for (const f of ['fallo_a', 'fallo_b', 'otro']) leerCartel(f);
    expect(cumple('leidos:fallo_:2')).toBe(true);
    expect(cumple('leidos:fallo_:3')).toBe(false);
    expect(cumple('!leidos:fallo_:8')).toBe(true);
  });
});

describe('Nexo QC: recepción y salas de los bancos (Fase E)', () => {
  const mapas = contenidoActivo.mapas;
  const mapa = mapas.lab_qc;
  const dialogos = contenidoActivo.dialogos;
  const misiones = contenidoActivo.niveles.misiones;
  /** Un NPC lo busca en todos los mapas (el guía de cada banco está en su sala). */
  const npc = (id: string, enMapa?: string) =>
    Object.values(mapas).filter((m) => !enMapa || m.id === enMapa).flatMap((m) => m.npcs).find((n) => n.id === id)!;
  beforeEach(() => {
    usarContenido(contenidoActivo);
    nuevaPartida('Prueba', 0, false);
  });

  it('la recepción es el mapa inicial (id lab_qc, así valen las partidas viejas) y hay una sala por banco', () => {
    expect(contenidoActivo.mapaInicial).toBe('lab_qc');
    expect(Object.keys(mapas).sort()).toEqual(['lab_qc', 'sala_b1', 'sala_b2', 'sala_b3', 'sala_b4', 'sala_b5', 'sala_b6', 'sala_enac']);
    expect(mapa.npcs.map((n) => n.id).sort()).toEqual(['ferrer', 'montero', 'tubi']);
    for (let n = 1; n <= 6; n++) expect(mapas[`sala_b${n}`].npcs.map((x) => x.id)).toEqual([['ferrer', 'oscar', 'ramon', 'bea', 'victor', 'nuria'][n - 1]]);
    expect(contenidoActivo.config.fondoTitulo).toHaveLength(3);
    for (const f of contenidoActivo.config.fondoTitulo!) expect(f).toHaveLength(15);
  });

  it('todo se puede alcanzar: NPC, puestos y puertas tienen una casilla libre al lado a la que se llega andando', () => {
    for (const m of Object.values(mapas)) {
      const libre = (x: number, y: number) => {
        const ch = m.tiles[y]?.[x];
        return !!ch && !SOLIDOS.has(m.leyenda[ch]) && !m.npcs.some((n) => n.x === x && n.y === y);
      };
      expect(libre(m.inicio.x, m.inicio.y), `${m.id} inicio`).toBe(true);
      const vistos = new Set([`${m.inicio.x},${m.inicio.y}`]);
      const cola = [[m.inicio.x, m.inicio.y]];
      while (cola.length) {
        const [x, y] = cola.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = `${x + dx},${y + dy}`;
          if (!vistos.has(k) && libre(x + dx, y + dy)) { vistos.add(k); cola.push([x + dx, y + dy]); }
        }
      }
      const alcanzable = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => vistos.has(`${x + dx},${y + dy}`));
      for (const o of [...m.npcs, ...m.carteles, ...m.puertas]) expect(alcanzable(o.x, o.y), `${m.id} (${o.x},${o.y})`).toBe(true);
      for (const n of m.npcs) expect(SOLIDOS.has(m.leyenda[m.tiles[n.y][n.x]]), `${m.id} ${n.id} encima de algo sólido`).toBe(false);
      for (const pu of m.puertas.filter((x) => x.destino)) {
        const d = mapas[pu.destino!.mapa];
        expect(SOLIDOS.has(d.leyenda[d.tiles[pu.destino!.y][pu.destino!.x]]), `${m.id} → ${d.id}`).toBe(false);
      }
    }
  });

  it('la puerta del Banco 1 se abre tras hablar con Ferrer; las de los Bancos 2–6, tras la M1.1', () => {
    const puerta = (n: number) => mapa.puertas.find((p) => p.destino?.mapa === `sala_b${n}`)!;
    expect(cumple(puerta(1).si)).toBe(false);
    partida().flags.qc_intro = true;
    expect(cumple(puerta(1).si)).toBe(true);
    for (let n = 2; n <= 6; n++) expect(cumple(puerta(n).si), `B${n}`).toBe(false);
    completarMision('M1.1', 2, true);
    for (let n = 2; n <= 6; n++) expect(cumple(puerta(n).si), `B${n}`).toBe(true);
    for (let n = 1; n <= 6; n++) {
      expect(dialogos[puerta(n).dialogo!]).toBeDefined();
      for (const vuelta of mapas[`sala_b${n}`].puertas) {
        expect(vuelta.destino).toMatchObject({ mapa: 'lab_qc', x: puerta(n).x });
        expect(Math.abs(vuelta.destino!.y - puerta(n).y), `vuelta de la sala ${n}: junto a su puerta`).toBe(1);
      }
    }
  });

  it('en cada sala hay un puesto por misión que se abre en orden, y el atril de la pre-auditoría al final', () => {
    const grupos: [number, string[]][] = [1, 2, 3, 4, 5, 6].map((n) => [n, misiones.filter((m) => m.id.startsWith(`M${n}.`)).map((m) => m.id)]);
    const visibles = (id: string) => dialogos[id].eleccion!.opciones.filter((o) => cumple(o.si)).map((o) => o.texto);
    for (const [n, ids] of grupos) {
      const sala = mapas[`sala_b${n}`];
      const puestos = sala.carteles.filter((c) => c.marca);
      expect(puestos.map((c) => c.dialogo), `B${n}`).toEqual([...ids.map((id) => `est_${id.replace('.', '').toLowerCase()}`), `est_p${n}`]);
      const cerrado = (k: number) => !!puestos[k].alternativa && cumple(puestos[k].alternativa!.si);
      if (n > 1) {
        expect(cerrado(0), `B${n} sin presentar`).toBe(true);
        partida().flags[`b${n}_intro`] = true;
      }
      expect(cerrado(0)).toBe(false);
      expect(visibles(puestos[0].dialogo!)).toEqual(['Empezar la misión', 'Ahora no']);
      ids.forEach((id, k) => {
        if (k + 1 < ids.length) expect(cerrado(k + 1), `${ids[k + 1]} antes de tiempo`).toBe(true);
        expect(cerrado(ids.length), `P${n} antes de tiempo`).toBe(true);
        completarMision(id, 2, true);
        if (k + 1 < ids.length) expect(cerrado(k + 1), `${ids[k + 1]} tras ${id}`).toBe(false);
      });
      expect(visibles(puestos[0].dialogo!)).toEqual(['Repetir la misión', 'Repasar desde la práctica', 'Ahora no']);
      expect(cerrado(ids.length), `P${n}`).toBe(false);
      expect(dialogos[`est_p${n}`].eleccion!.opciones[0].accion).toBe(`mision:P${n}`);
      for (const c of puestos) if (c.alternativa) expect(dialogos[c.alternativa.dialogo], c.alternativa.dialogo).toBeDefined();
    }
  });

  it('Tubi orienta en la recepción y Ferrer espera en la entrada hasta presentarse', () => {
    const ferrer = npc('ferrer', 'lab_qc');
    expect(cumple(ferrer.si)).toBe(true);
    expect(ferrer.dialogos.find((x) => cumple(x.si))!.id).toBe('ferrer_intro');
    partida().flags.qc_intro = true;
    expect(cumple(ferrer.si)).toBe(false);
    expect(cumple(npc('ferrer', 'sala_b1').si)).toBe(true);
    expect(dialogos.tubi_rec.lineas.length).toBeGreaterThan(0);
  });

  it('el Dr. Ferrer te presenta el lab, te guía misión a misión y cierra con el sello 1', () => {
    const ferrer = npc('ferrer', 'sala_b1');
    const d = () => ferrer.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('ferrer_intro');
    partida().flags.qc_intro = true;
    expect(d()).toBe('ferrer_m11');
    for (let k = 1; k <= 8; k++) {
      completarMision(`M1.${k}`, 2, true);
      if (k === 2) { expect(d()).toBe('ferrer_pista'); partida().flags.pista_1 = true; } // Fase F
      expect(d()).toBe(`ferrer_m1${k + 1}`);
    }
    completarMision('M1.9', 2, true);
    expect(d()).toBe('ferrer_p1');
    partida().flags.sello_1 = true;
    expect(d()).toBe('ferrer_fin');
    for (const m of Object.values(mapas)) for (const n of m.npcs) for (const x of n.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Óscar, Ramón, Bea, Víctor y Nuria te presentan sus salas tras la M1.1', () => {
    const d = (id: string) => npc(id).dialogos.find((x) => cumple(x.si))!.id;
    expect(d('oscar')).toBe('oscar_cerrado');
    expect(d('ramon')).toBe('ramon_cerrado');
    completarMision('M1.1', 2, true);
    expect(d('oscar')).toBe('oscar_intro');
    expect(d('ramon')).toBe('ramon_intro');
    expect(d('bea')).toBe('bea_intro');
    expect(d('victor')).toBe('victor_intro');
    expect(d('nuria')).toBe('nuria_intro');
  });

  it('Óscar te guía misión a misión y cierra con el sello 2', () => {
    const oscar = npc('oscar');
    const d = () => oscar.dialogos.find((x) => cumple(x.si))!.id;
    completarMision('M1.1', 2, true);
    partida().flags.b2_intro = true;
    expect(d()).toBe('oscar_m21');
    for (let k = 1; k <= 8; k++) {
      completarMision(`M2.${k}`, 2, true);
      if (k === 2) { expect(d()).toBe('oscar_pista'); partida().flags.pista_2 = true; } // Fase F
      expect(d()).toBe(`oscar_m2${k + 1}`);
    }
    completarMision('M2.9', 2, true);
    expect(d()).toBe('oscar_p2');
    partida().flags.sello_2 = true;
    expect(d()).toBe('oscar_fin');
    for (const x of oscar.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Ramón te guía misión a misión y cierra con el sello 3', () => {
    const ramon = npc('ramon');
    const d = () => ramon.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('ramon_cerrado');
    completarMision('M1.1', 2, true);
    expect(d()).toBe('ramon_intro');
    partida().flags.b3_intro = true;
    expect(d()).toBe('ramon_m31');
    for (let k = 1; k <= 3; k++) {
      completarMision(`M3.${k}`, 2, true);
      expect(d()).toBe(`ramon_m3${k + 1}`);
    }
    completarMision('M3.4', 2, true);
    expect(d()).toBe('ramon_pista'); // Fase F
    partida().flags.pista_3 = true;
    expect(d()).toBe('ramon_p3');
    partida().flags.sello_3 = true;
    expect(d()).toBe('ramon_fin');
    for (const x of ramon.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Bea te guía misión a misión y cierra con el sello 4', () => {
    const bea = npc('bea');
    const d = () => bea.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('bea_cerrado');
    completarMision('M1.1', 2, true);
    expect(d()).toBe('bea_intro');
    partida().flags.b4_intro = true;
    expect(d()).toBe('bea_m41');
    for (let k = 1; k <= 4; k++) {
      completarMision(`M4.${k}`, 2, true);
      if (k === 2) { expect(d()).toBe('bea_pista'); partida().flags.pista_4 = true; } // Fase F
      expect(d()).toBe(`bea_m4${k + 1}`);
    }
    completarMision('M4.5', 2, true);
    expect(d()).toBe('bea_p4');
    partida().flags.sello_4 = true;
    expect(d()).toBe('bea_fin');
    for (const x of bea.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Víctor te guía misión a misión y cierra con el sello 5', () => {
    const victor = npc('victor');
    const d = () => victor.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('victor_cerrado');
    completarMision('M1.1', 2, true);
    expect(d()).toBe('victor_intro');
    partida().flags.b5_intro = true;
    expect(d()).toBe('victor_m51');
    for (let k = 1; k <= 4; k++) {
      completarMision(`M5.${k}`, 2, true);
      if (k === 3) { expect(d()).toBe('victor_pista'); partida().flags.pista_5 = true; } // Fase F
      expect(d()).toBe(`victor_m5${k + 1}`);
    }
    completarMision('M5.5', 2, true);
    expect(d()).toBe('victor_p5');
    partida().flags.sello_5 = true;
    expect(d()).toBe('victor_fin');
    for (const x of victor.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Nuria te guía misión a misión y cierra con el sello 6', () => {
    const nuria = npc('nuria');
    const d = () => nuria.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('nuria_cerrado');
    completarMision('M1.1', 2, true);
    expect(d()).toBe('nuria_intro');
    partida().flags.b6_intro = true;
    expect(d()).toBe('nuria_m61');
    for (let k = 1; k <= 4; k++) {
      completarMision(`M6.${k}`, 2, true);
      if (k === 4) { expect(d()).toBe('nuria_pista'); partida().flags.pista_6 = true; } // Fase F
      expect(d()).toBe(`nuria_m6${k + 1}`);
    }
    completarMision('M6.5', 2, true);
    expect(d()).toBe('nuria_p6');
    partida().flags.sello_6 = true;
    expect(d()).toBe('nuria_fin');
    for (const x of nuria.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('Montero lleva la cuenta de los sellos', () => {
    const montero = npc('montero');
    const d = () => montero.dialogos.find((x) => cumple(x.si))!.id;
    expect(d()).toBe('montero_qc');
    partida().flags.sello_2 = true;
    expect(d()).toBe('montero_s2');
    partida().flags.sello_1 = true;
    expect(d()).toBe('montero_s12');
    partida().flags.sello_2 = false;
    partida().flags.sello_3 = true;
    expect(d()).toBe('montero_s13');
    partida().flags.sello_2 = true;
    expect(d()).toBe('montero_s123');
    partida().flags.sello_1 = false;
    expect(d()).toBe('montero_s23');
    partida().flags.sello_2 = false;
    expect(d()).toBe('montero_s3');
    partida().flags.sello_4 = true;
    expect(d()).toBe('montero_s34');
    partida().flags.sello_1 = true;
    partida().flags.sello_2 = true;
    expect(d()).toBe('montero_s1234');
    partida().flags.sello_5 = true;
    expect(d()).toBe('montero_s12345');
    partida().flags.sello_3 = false;
    expect(d()).toBe('montero_s1245');
    partida().flags.sello_3 = true;
    partida().flags.sello_6 = true;
    expect(d()).toBe('montero_s123456');
    expect(dialogos.montero_s123456.lineas[0].texto).toContain('sala de auditoría');
    for (const x of montero.dialogos) expect(dialogos[x.id], x.id).toBeDefined();
  });

  it('cada opción apunta a una misión, práctica o diálogo que existe', () => {
    for (const dlg of Object.values(dialogos)) for (const o of dlg.eleccion?.opciones ?? []) {
      const [tipo, valor] = (o.accion ?? '').split(':');
      if (tipo === 'dialogo') expect(dialogos[valor], o.accion).toBeDefined();
      if (tipo === 'mision' || tipo === 'practica') expect(misiones.some((m) => m.id === valor), o.accion).toBe(true);
    }
  });
});

describe('Historia: el misterio del L-1501 (Fase F)', () => {
  const mapas = contenidoActivo.mapas;
  const dialogos = contenidoActivo.dialogos;
  const PISTAS = [['ferrer', 'M1.2'], ['oscar', 'M2.2'], ['ramon', 'M3.4'], ['bea', 'M4.2'], ['victor', 'M5.3'], ['nuria', 'M6.4']];
  /** Lo que abre un cartel ahora mismo (como hace el Mundo: la alternativa manda si se cumple). */
  const abre = (mapa: string, dialogo: string) => {
    const c = mapas[mapa].carteles.find((o) => o.dialogo === dialogo)!;
    return c.alternativa && cumple(c.alternativa.si) ? c.alternativa.dialogo : c.dialogo;
  };
  const opciones = (id: string) => dialogos[id].eleccion!.opciones.filter((o) => cumple(o.si)).map((o) => o.texto);
  const npc = (mapa: string, id: string) => mapas[mapa].npcs.find((n) => n.id === id)!;
  const habla = (mapa: string, id: string) => npc(mapa, id).dialogos.find((x) => cumple(x.si))!.id;
  beforeEach(() => {
    usarContenido(contenidoActivo);
    nuevaPartida('Prueba', 0, false);
  });

  it('cada sala tiene la carpeta del L-1501: cerrada hasta su misión, y al abrirla da la pista', () => {
    PISTAS.forEach(([, mision], k) => {
      const n = k + 1;
      expect(abre(`sala_b${n}`, `carpeta_b${n}`)).toBe(`carpeta_b${n}_cerrada`);
      completarMision(mision, 2, true);
      expect(abre(`sala_b${n}`, `carpeta_b${n}`)).toBe(`carpeta_b${n}`);
      expect(dialogos[`carpeta_b${n}`].accion).toBe(`flag:pista_${n}`);
      expect(dialogos[`carpeta_b${n}_cerrada`].lineas[0].texto).toContain(mision);
    });
  });

  it('cada guía anuncia su parte del caso y, tras su misión, da la pista una sola vez', () => {
    for (const [guia] of PISTAS) {
      const intro = guia === 'ferrer' ? 'ferrer_m11' : `${guia}_intro`;
      expect(dialogos[intro].lineas.some((l) => l.texto.includes('L-1501')), intro).toBe(true);
    }
    partida().flags.qc_intro = true;
    completarMision('M1.1', 2, true);
    expect(habla('sala_b1', 'ferrer')).toBe('ferrer_m12');
    completarMision('M1.2', 2, true);
    expect(habla('sala_b1', 'ferrer')).toBe('ferrer_pista');
    expect(dialogos.ferrer_pista.accion).toBe('flag:pista_1');
    partida().flags.pista_1 = true;
    expect(habla('sala_b1', 'ferrer')).toBe('ferrer_m13');
    // quien ya pasó de la misión también la recibe (ej.: Bea con todo hecho, antes del sello)
    partida().flags.b4_intro = true;
    for (let k = 1; k <= 5; k++) completarMision(`M4.${k}`, 2, true);
    expect(habla('sala_b4', 'bea')).toBe('bea_pista');
  });

  it('la pizarra del caso en recepción suma las pistas y solo con las seis da la conclusión', () => {
    const r = mapas.lab_qc;
    const c = r.carteles.find((o) => o.dialogo === 'qc_caso')!;
    expect(r.leyenda[r.tiles[c.y][c.x]]).toBe('pizarra_caso');
    expect(opciones('qc_caso')).toEqual(['Cerrar']);
    for (let n = 1; n <= 6; n++) {
      partida().flags[`pista_${n}`] = true;
      expect(opciones('qc_caso')).toHaveLength(n + 1 + (n === 6 ? 1 : 0));
    }
    expect(opciones('qc_caso')).toContain('Conclusión');
    expect(opciones('qc_caso').length).toBeLessThanOrEqual(8); // el menú cabe sobre la caja de diálogo
    expect(dialogos.caso_fin.accion).toBe('flag:caso_resuelto');
    for (let n = 1; n <= 6; n++) expect(dialogos[`caso_p${n}`]).toBeDefined();
  });

  it('Tubi y Montero reaccionan al caso resuelto', () => {
    expect(habla('lab_qc', 'tubi')).toBe('tubi_rec');
    for (let n = 1; n <= 6; n++) partida().flags[`pista_${n}`] = true;
    expect(habla('lab_qc', 'tubi')).toBe('tubi_caso');
    expect(habla('lab_qc', 'montero')).toBe('montero_qc');
    partida().flags.caso_resuelto = true;
    expect(habla('lab_qc', 'tubi')).toBe('tubi_rec');
    expect(habla('lab_qc', 'montero')).toBe('montero_caso');
    partida().flags.montero_caso = true;
    partida().flags.sello_1 = true;
    expect(habla('lab_qc', 'montero')).toBe('montero_s1');
  });
});

describe('Final: auditoría ENAC y lote liberado (Fase H)', () => {
  const mapas = contenidoActivo.mapas;
  const dialogos = contenidoActivo.dialogos;
  const misiones = contenidoActivo.niveles.misiones;
  const opciones = (id: string) => dialogos[id].eleccion!.opciones.filter((o) => cumple(o.si)).map((o) => o.texto);
  const npc = (mapa: string, id: string) => mapas[mapa].npcs.find((n) => n.id === id)!;
  const habla = (mapa: string, id: string) => npc(mapa, id).dialogos.find((x) => cumple(x.si))!.id;
  const cartel = (mapa: string, dlg: string) => {
    const c = mapas[mapa].carteles.find((o) => o.dialogo === dlg)!;
    return c.alternativa && cumple(c.alternativa.si) ? c.alternativa.dialogo : c.dialogo;
  };
  const sellos = () => { for (let n = 1; n <= 6; n++) partida().flags[`sello_${n}`] = true; };
  beforeEach(() => {
    usarContenido(contenidoActivo);
    nuevaPartida('Prueba', 0, false);
  });

  it('el jefe tiene 6 fases de 6 preguntas (una por UD, sin pistas) y la Inspección final de 40', () => {
    for (let n = 1; n <= 6; n++) {
      const m = misiones.find((x) => x.id === `J${n}`)!;
      expect(m.preguntas).toEqual({ unidad: n, max: 6 });
      expect(m.jefe).toMatchObject({ inicio: 40, maximo: 100, acierto: 10, fallo: 20, sinPistas: true });
    }
    const j7 = misiones.find((x) => x.id === 'J7')!;
    expect(j7).toMatchObject({ examen: true, aprobado: 0.7, premio: 'jefe_vencido' });
    expect(j7.preguntas.max).toBe(40);
    for (const id of ['AUD', 'AUDI']) expect(misiones.some((x) => x.id === id)).toBe(true);
    const t = contenidoActivo.config.textos;
    expect(t.jefeBarra).toBe('Desviación');
    expect(t.jefeDerrotaSub).toContain('Acreditación suspendida');
    expect(t.jefeDerrota.length * 12).toBeLessThanOrEqual(236); // se pinta a escala 2
  });

  it('la sala de auditoría se abre con los seis sellos y Montero se muda dentro', () => {
    const r = mapas.lab_qc;
    const p = r.puertas.find((o) => o.destino?.mapa === 'sala_enac')!;
    expect(r.leyenda[r.tiles[p.y][p.x]]).toBe('puerta_enac');
    expect(cumple(p.si)).toBe(false);
    sellos();
    expect(cumple(p.si)).toBe(true);
    expect(cumple(npc('lab_qc', 'montero').si)).toBe(true);
    expect(habla('sala_enac', 'montero')).toBe('montero_enac_intro');
    expect(dialogos.montero_enac_intro.accion).toBe('flag:enac_intro');
    partida().flags.enac_intro = true;
    expect(cumple(npc('lab_qc', 'montero').si)).toBe(false);
    // la puerta de vuelta lleva a la de la recepción
    const vuelta = mapas.sala_enac.puertas[0].destino!;
    expect(vuelta.mapa).toBe('lab_qc');
    expect(Math.abs(vuelta.x - p.x) + Math.abs(vuelta.y - p.y)).toBe(1);
  });

  it('los atriles se abren en orden y Montero ofrece la inspección tras la fase 6', () => {
    sellos();
    expect(cartel('sala_enac', 'est_j1')).toBe('est_j_intro');
    partida().flags.enac_intro = true;
    expect(cartel('sala_enac', 'est_j1')).toBe('est_j1');
    expect(cartel('sala_enac', 'est_j2')).toBe('est_j2_cerrado');
    expect(habla('sala_enac', 'montero')).toBe('montero_j1');
    for (let n = 1; n <= 6; n++) {
      completarMision(`J${n}`, 6, true);
      if (n < 6) {
        expect(cartel('sala_enac', `est_j${n + 1}`)).toBe(`est_j${n + 1}`);
        expect(habla('sala_enac', 'montero')).toBe(`montero_j${n + 1}`);
      }
    }
    expect(habla('sala_enac', 'montero')).toBe('montero_j7');
    expect(opciones('est_j1')).toEqual(['Repetir la fase', 'Ahora no']);
  });

  it('al superar la inspección: créditos, lote liberado y reacciones', () => {
    sellos();
    expect(cartel('lab_qc', 'qc_archivo')).toBe('qc_archivo');
    completarMision('J7', 30, true);
    expect(partida().flags.jefe_vencido).toBe(true);
    expect(habla('sala_enac', 'montero')).toBe('montero_fin');
    expect(dialogos.montero_fin.eleccion!.opciones.map((o) => o.accion)).toEqual(['creditos', 'mision:AUD', 'mision:AUDI', undefined]);
    expect(cartel('lab_qc', 'qc_archivo')).toBe('qc_archivo_liberado');
    expect(dialogos.qc_archivo_liberado.lineas[0].texto).toContain('LIBERADO');
    expect(habla('lab_qc', 'tubi')).toBe('tubi_fin');
    expect(habla('sala_b1', 'ferrer')).toBe('ferrer_liberado');
    expect(contenidoActivo.config.creditos!.join(' ')).toContain('L-1501');
  });

  it('la Auditoría final del menú pide los seis sellos', () => {
    const si = contenidoActivo.config.auditoriaSi!;
    for (let n = 1; n <= 5; n++) partida().flags[`sello_${n}`] = true;
    expect(cumple(si)).toBe(false);
    partida().flags.sello_6 = true;
    expect(cumple(si)).toBe(true);
  });
});

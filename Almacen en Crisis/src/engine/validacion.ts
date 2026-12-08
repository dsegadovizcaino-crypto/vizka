// Validador de contenido (npm run validar). Puro: sirve para el script y para los tests.
import { TEMAS } from './systems/musica.ts';
import { NOMBRES_TILES } from '../art/tiles.ts';
import { NOMBRES_ICONOS } from '../art/iconos.ts';
import { PRACTICA_LIMITES } from './practicar.ts';
import { envolver, normalizar } from './texto.ts';
import { MINIJUEGO_LIMITES } from './minijuegos.ts';
import { cumpleFiltro } from './contenido.ts';
import type { Contenido } from './tipos.ts';

export interface Informe {
  errores: string[];
  avisos: string[];
  cobertura: { unidad: number; apartado: string; preguntas: number }[];
}

/** Límites de pantalla (240×160 con fuente de 6 px): caracteres por línea y líneas máximas. */
export const LIMITES = {
  enunciado: { ancho: 38, lineas: 5 },
  opcion: { ancho: 35, lineas: 2 },
  explicacion: { ancho: 36, lineas: 6 },
  dialogo: { ancho: 31 },
};

const ACCIONES = /^((mision|practica):[\w.]+|turno-noche|ficha|manual|flag:[\w.-]+)$/;
const UNA_CONDICION = /^!?((mision|flag):[\w.-]+|leidos:[\w.-]+:\d+)$/;
const condicionValida = (c: string) => c.split('&').every((x) => UNA_CONDICION.test(x.trim()));

export function validar(c: Contenido, objetivos?: Record<number, number>): Informe {
  const errores: string[] = [];
  const avisos: string[] = [];
  const cfg = c.config;

  // --- Preguntas ---
  const ids = new Set<string>();
  const cuenta = new Map<string, number>();
  for (const p of c.preguntas) {
    const donde = `Pregunta ${p.id ?? '(sin id)'}`;
    if (!p.id) errores.push(`${donde}: falta el id`);
    if (ids.has(p.id)) errores.push(`${donde}: id repetido`);
    ids.add(p.id);
    if (!Array.isArray(p.opciones) || p.opciones.length !== 4) errores.push(`${donde}: debe tener exactamente 4 opciones`);
    else {
      if (new Set(p.opciones.map((o) => o.trim().toLowerCase())).size !== 4) errores.push(`${donde}: hay opciones repetidas`);
      p.opciones.forEach((o, i) => {
        if (!o?.trim()) errores.push(`${donde}: la opción ${i + 1} está vacía`);
        else if (envolver(o, LIMITES.opcion.ancho).length > LIMITES.opcion.lineas)
          avisos.push(`${donde}: la opción ${i + 1} es demasiado larga para la pantalla`);
      });
    }
    if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta > 3) errores.push(`${donde}: "correcta" debe ser 0, 1, 2 o 3`);
    if (!p.explicacion?.trim()) errores.push(`${donde}: falta la explicación`);
    else if (envolver(p.explicacion, LIMITES.explicacion.ancho).length > LIMITES.explicacion.lineas)
      avisos.push(`${donde}: la explicación es demasiado larga para la pantalla`);
    if (!p.enunciado?.trim()) errores.push(`${donde}: falta el enunciado`);
    else if (envolver(p.enunciado, LIMITES.enunciado.ancho).length > LIMITES.enunciado.lineas)
      avisos.push(`${donde}: el enunciado es demasiado largo para la pantalla`);
    if (![1, 2, 3].includes(p.dificultad)) errores.push(`${donde}: la dificultad debe ser 1, 2 o 3`);
    if (!p.origen) errores.push(`${donde}: falta el origen`);
    const u = cfg.unidades.find((x) => x.num === p.unidad);
    if (!u) errores.push(`${donde}: la unidad ${p.unidad} no existe en config.json`);
    else if (!u.apartados.some((a) => a.id === p.apartado))
      errores.push(`${donde}: el apartado ${p.apartado} no está en el índice de la UD${p.unidad}`);
    const esperado = `UD${p.unidad}-${p.apartado}-`;
    if (p.id && !p.id.startsWith(esperado)) errores.push(`${donde}: el id debería empezar por ${esperado}`);
    const k = `${p.unidad}|${p.apartado}`;
    cuenta.set(k, (cuenta.get(k) ?? 0) + 1);
  }

  // --- Prácticas: aprender haciendo antes de preguntar ---
  const L = PRACTICA_LIMITES;
  const cabe = (t: string, ancho: number, lineas: number) => envolver(t, ancho).length <= lineas;
  const dueno = new Map<string, string>();
  const idsConcepto = new Set<string>();
  for (const con of c.practicas ?? []) {
    const donde = `Práctica ${con.id}`;
    if (idsConcepto.has(con.id)) errores.push(`${donde}: id repetido`);
    idsConcepto.add(con.id);
    const u = cfg.unidades.find((x) => x.num === con.unidad);
    if (!u?.apartados.some((a) => a.id === con.apartado)) errores.push(`${donde}: el apartado UD${con.unidad} ${con.apartado} no está en el índice`);
    if (!['balda', 'sello', 'boton'].includes(con.estilo)) errores.push(`${donde}: estilo desconocido "${con.estilo}"`);
    if ((con.nombre ?? '').length > L.nombreAncho) errores.push(`${donde}: el nombre es demasiado largo`);
    if (!c.personajes[con.demo?.quien]) errores.push(`${donde}: la demostración la hace un personaje que no existe`);
    if (!cabe(con.demo?.texto ?? '', L.mensajeAncho, L.mensajeLineas)) errores.push(`${donde}: la frase de la demostración no cabe (máx. ${L.mensajeLineas} líneas)`);
    if ((con.destinos ?? []).length < 2) errores.push(`${donde}: necesita al menos 2 destinos`);
    for (const d of con.destinos ?? [])
      if (!cabe(d.texto, L.destinoAncho, L.destinoLineas)) errores.push(`${donde}: el destino "${d.texto}" no cabe`);
    if ((con.objetos ?? []).length < 3) errores.push(`${donde}: necesita al menos 3 objetos para practicar`);
    for (const o of con.objetos ?? []) {
      if (!con.destinos.some((d) => d.id === o.destino)) errores.push(`${donde}: el objeto "${o.texto}" va a un destino que no existe`);
      if (!NOMBRES_ICONOS.includes(o.icono)) errores.push(`${donde}: el icono "${o.icono}" no existe`);
      if (!cabe(o.texto, L.objetoAncho, L.objetoLineas)) errores.push(`${donde}: el objeto "${o.texto}" no cabe`);
      if (!cabe(o.porque, L.mensajeAncho, L.mensajeLineas)) errores.push(`${donde}: la explicación de Tubi para "${o.texto}" no cabe (máx. ${L.mensajeLineas} líneas)`);
    }
    const f = con.ficha;
    if (!f?.lineas?.length || f.lineas.length > L.fichaLineas) errores.push(`${donde}: la ficha debe tener de 1 a ${L.fichaLineas} líneas`);
    for (const l of f?.lineas ?? []) if (l.length > L.fichaAncho) errores.push(`${donde}: la línea de ficha "${l}" pasa de ${L.fichaAncho} caracteres`);
    if ((f?.titulo ?? '').length > L.nombreAncho + 6) errores.push(`${donde}: el título de la ficha es demasiado largo`);
    if (!con.preguntas?.length) errores.push(`${donde}: no enseña ninguna pregunta`);
    for (const id of con.preguntas ?? []) {
      const p = c.preguntas.find((x) => x.id === id);
      if (!p) errores.push(`${donde}: la pregunta ${id} no existe`);
      else {
        if (p.unidad !== con.unidad) errores.push(`${donde}: la pregunta ${id} es de otra unidad`);
        if (envolver(p.explicacion, LIMITES.explicacion.ancho).length > L.explicacionLineas)
          errores.push(`Pregunta ${id}: la explicación pasa de ${L.explicacionLineas} líneas (regla: nada de bloques de más de 3 líneas)`);
      }
      if (dueno.has(id)) errores.push(`${donde}: la pregunta ${id} ya la enseña ${dueno.get(id)}`);
      dueno.set(id, con.id);
    }
  }
  for (const m of c.niveles.misiones) {
    for (const id of m.practica ?? []) if (!idsConcepto.has(id)) errores.push(`Misión ${m.id}: practica "${id}", que no existe`);
    if (m.practica?.length) {
      const ensena = new Set(m.practica.flatMap((id) => (c.practicas ?? []).find((x) => x.id === id)?.preguntas ?? []));
      const sel = c.preguntas.filter((p) =>
        (m.preguntas.ids ? m.preguntas.ids.includes(p.id) : true) && cumpleFiltro(m.preguntas, p));
      for (const p of sel) if (!ensena.has(p.id)) errores.push(`Misión ${m.id}: pregunta ${p.id} sin practicar antes (añádela a un concepto)`);
    }
  }
  // Una pregunta que ningún concepto enseña nunca sale en el juego normal (solo en la Auditoría final).
  const conPractica = new Set((c.practicas ?? []).map((x) => x.unidad));
  for (const p of c.preguntas)
    if (conPractica.has(p.unidad) && !dueno.has(p.id)) avisos.push(`Pregunta ${p.id}: ningún concepto la practica (solo saldrá en la Auditoría final)`);

  // --- Cobertura ---
  const cobertura: Informe['cobertura'] = [];
  for (const u of cfg.unidades) {
    let total = 0;
    for (const a of u.apartados) {
      const n = cuenta.get(`${u.num}|${a.id}`) ?? 0;
      total += n;
      cobertura.push({ unidad: u.num, apartado: a.id, preguntas: n });
      if (n < 4) avisos.push(`Cobertura: UD${u.num} apartado ${a.id} tiene ${n} pregunta(s) (mínimo 4)`);
    }
    const obj = objetivos?.[u.num];
    if (obj !== undefined && total < obj) avisos.push(`Cobertura: UD${u.num} tiene ${total} de ${obj} preguntas objetivo`);
  }

  // --- Personajes y diálogos ---
  for (const [id, d] of Object.entries(c.dialogos)) {
    if (!d.lineas?.length) errores.push(`Diálogo ${id}: no tiene líneas`);
    for (const l of d.lineas ?? []) {
      if (!['jugador', 'narrador'].includes(l.quien) && !c.personajes[l.quien])
        errores.push(`Diálogo ${id}: el personaje "${l.quien}" no existe`);
    }
    for (const acc of [d.accion, ...(d.eleccion?.opciones ?? []).map((o) => o.accion)]) {
      if (acc) for (const a of acc.split(',')) if (!ACCIONES.test(a.trim())) errores.push(`Diálogo ${id}: acción desconocida "${a}"`);
    }
  }

  // --- Misiones ---
  for (const m of c.niveles.misiones) {
    const n = c.preguntas.filter((p) =>
      (m.preguntas.ids ? m.preguntas.ids.includes(p.id) : true) && cumpleFiltro(m.preguntas, p)).length;
    if (n === 0) errores.push(`Misión ${m.id}: no hay preguntas que cumplan su filtro`);
  }

  // --- Mapas ---
  for (const [id, mapa] of Object.entries(c.mapas)) {
    const ancho = mapa.tiles[0]?.length ?? 0;
    mapa.tiles.forEach((fila, y) => {
      if (fila.length !== ancho) errores.push(`Mapa ${id}: la fila ${y} mide ${fila.length} y debería medir ${ancho}`);
      for (const ch of fila) if (!mapa.leyenda[ch]) errores.push(`Mapa ${id}: el carácter "${ch}" (fila ${y}) no está en la leyenda`);
    });
    for (const [ch, t] of Object.entries(mapa.leyenda))
      if (!NOMBRES_TILES.includes(t)) errores.push(`Mapa ${id}: la leyenda "${ch}" usa un tile que no existe (${t})`);
    const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < ancho && y < mapa.tiles.length;
    if (!dentro(mapa.inicio.x, mapa.inicio.y)) errores.push(`Mapa ${id}: el inicio está fuera del mapa`);
    for (const n of mapa.npcs) {
      if (!c.personajes[n.personaje]) errores.push(`Mapa ${id}: el NPC ${n.id} usa un personaje que no existe`);
      if (!dentro(n.x, n.y)) errores.push(`Mapa ${id}: el NPC ${n.id} está fuera del mapa`);
      if (n.si && !condicionValida(n.si)) errores.push(`Mapa ${id}: condición desconocida "${n.si}"`);
      for (const d of n.dialogos) {
        if (!c.dialogos[d.id]) errores.push(`Mapa ${id}: el NPC ${n.id} usa el diálogo "${d.id}", que no existe`);
        if (d.si && !condicionValida(d.si)) errores.push(`Mapa ${id}: condición desconocida "${d.si}"`);
      }
    }
    for (const o of mapa.carteles) if (!o.dialogo) errores.push(`Mapa ${id}: el cartel (${o.x},${o.y}) no tiene diálogo`);
    for (const o of [...mapa.carteles, ...mapa.puertas]) {
      for (const dlg of [o.dialogo, o.alternativa?.dialogo]) if (dlg && !c.dialogos[dlg]) errores.push(`Mapa ${id}: el diálogo "${dlg}" no existe`);
      for (const si of [o.si, o.alternativa?.si]) if (si && !condicionValida(si)) errores.push(`Mapa ${id}: condición desconocida "${si}"`);
      if (!o.dialogo && !o.destino) errores.push(`Mapa ${id}: la puerta (${o.x},${o.y}) no tiene ni diálogo ni destino`);
      if (o.destino) {
        const dm = c.mapas[o.destino.mapa];
        if (!dm) errores.push(`Mapa ${id}: la puerta (${o.x},${o.y}) lleva a un mapa que no existe (${o.destino.mapa})`);
        else if (!dm.tiles[o.destino.y]?.[o.destino.x]) errores.push(`Mapa ${id}: la puerta (${o.x},${o.y}) lleva fuera del mapa ${o.destino.mapa}`);
      }
      if (!dentro(o.x, o.y)) errores.push(`Mapa ${id}: un cartel o puerta está fuera del mapa`);
    }
    for (const m of mapa.oscuridad?.misiones ?? [])
      if (!c.niveles.misiones.some((x) => x.id === m)) errores.push(`Mapa ${id}: la oscuridad usa la misión ${m}, que no existe`);
    if (mapa.musica && !TEMAS[mapa.musica]) errores.push(`Mapa ${id}: el tema de música "${mapa.musica}" no existe`);
    const cr = mapa.contrarreloj;
    if (cr) {
      if (!c.dialogos[cr.dialogoTiempo]) errores.push(`Mapa ${id}: el contrarreloj usa el diálogo "${cr.dialogoTiempo}", que no existe`);
      if (!condicionValida(cr.si)) errores.push(`Mapa ${id}: condición desconocida "${cr.si}"`);
      if (!mapa.carteles.some((o) => o.dialogo?.startsWith(cr.prefijo))) errores.push(`Mapa ${id}: ningún cartel empieza por "${cr.prefijo}"`);
      // El prefijo no puede coincidir con carteles de otros mapas: se contarían juntos.
      for (const [otro, m2] of Object.entries(c.mapas))
        if (otro !== id && m2.carteles.some((o) => o.dialogo?.startsWith(cr.prefijo)))
          errores.push(`Mapa ${id}: el prefijo "${cr.prefijo}" también lo usan carteles del mapa ${otro}`);
    }
  }
  if (!c.mapas[c.mapaInicial]) errores.push(`El mapa inicial "${c.mapaInicial}" no existe`);

  // --- Minijuegos ---
  const M = MINIJUEGO_LIMITES;
  const cabeMj = (t: string, ancho: number, lineas: number) => envolver(t, ancho).length <= lineas;
  const idsMj = new Set<string>();
  for (const mj of c.minijuegos ?? []) {
    const donde = `Minijuego ${mj.id}`;
    if (idsMj.has(mj.id)) errores.push(`${donde}: id repetido`);
    idsMj.add(mj.id);
    if (!c.personajes[mj.quien]) errores.push(`${donde}: lo presenta un personaje que no existe ("${mj.quien}")`);
    if (!cabeMj(mj.intro ?? '', M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la presentación no cabe (máx. ${M.mensajeLineas} líneas)`);
    // En los encargos se añade "(★6/6 a la primera)" al final.
    const fin = mj.tipo === 'elegir' ? `${mj.fin} (★6/6 a la primera)` : mj.fin ?? '';
    if (!cabeMj(fin, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la frase final no cabe (máx. ${M.mensajeLineas} líneas)`);
    if (mj.tipo === 'memoria') {
      const ps = mj.parejas ?? [];
      if (ps.length < 2 || ps.length > M.maxParejas) errores.push(`${donde}: debe tener de 2 a ${M.maxParejas} parejas`);
      const textos = ps.flatMap((p) => [p.a, p.b]);
      if (new Set(textos).size !== textos.length) errores.push(`${donde}: hay cartas repetidas`);
      for (const t of textos) if (!cabeMj(t, M.cartaAncho, M.cartaLineas)) errores.push(`${donde}: la carta "${t}" no cabe`);
      for (const p1 of ps) for (const p2 of ps)
        if (p1 !== p2 && !cabeMj(`${p1.a} = ${p1.b} · ${p2.a} = ${p2.b}`, M.mensajeAncho, M.mensajeLineas))
          errores.push(`${donde}: la explicación de "${p1.a}" y "${p2.a}" no cabe (acorta las cartas)`);
    } else if (mj.tipo === 'ordenar') {
      const ps = mj.pasos ?? [];
      if (ps.length < 2 || ps.length > M.maxPasos) errores.push(`${donde}: debe tener de 2 a ${M.maxPasos} pasos`);
      for (const p of ps) {
        if (!cabeMj(p.texto, M.pasoAncho, 1)) errores.push(`${donde}: el paso "${p.texto}" no cabe en una línea`);
        if (!cabeMj(p.porque, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la explicación del paso "${p.texto}" no cabe`);
      }
    } else if (mj.tipo === 'elegir') {
      if ((mj.casos ?? []).length < 2) errores.push(`${donde}: necesita al menos 2 casos`);
      for (const o of mj.opciones ?? []) if (!cabeMj(o, M.opcionAncho, M.opcionLineas)) errores.push(`${donde}: la opción "${o}" no cabe`);
      for (const k of mj.casos ?? []) {
        const ops = k.opciones?.length ? k.opciones : mj.opciones ?? [];
        if (ops.length < 2) errores.push(`${donde}: el caso "${k.texto}" tiene menos de 2 opciones`);
        if (ops.length > 4 && k.opciones?.length) errores.push(`${donde}: el caso "${k.texto}" tiene más de 4 opciones`);
        if (!ops.includes(k.correcta)) errores.push(`${donde}: la respuesta de "${k.texto}" no está entre sus opciones`);
        for (const o of k.opciones ?? []) if (!cabeMj(o, M.opcionAncho, M.opcionLineas)) errores.push(`${donde}: la opción "${o}" no cabe`);
        if (!NOMBRES_ICONOS.includes(k.icono)) errores.push(`${donde}: el icono "${k.icono}" no existe`);
        if (!cabeMj(k.texto, M.casoAncho, M.casoLineas)) errores.push(`${donde}: el caso "${k.texto}" no cabe`);
        if (!cabeMj(k.porque, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la explicación de "${k.texto}" no cabe`);
      }
    } else errores.push(`${donde}: tipo desconocido "${(mj as { tipo: string }).tipo}"`);
  }
  const usados = new Set<string>();
  for (const m of c.niveles.misiones)
    for (const id of m.minijuegos ?? []) {
      if (!idsMj.has(id)) errores.push(`Misión ${m.id}: el minijuego "${id}" no existe`);
      if (usados.has(id)) errores.push(`Misión ${m.id}: el minijuego "${id}" ya lo usa otra misión`);
      usados.add(id);
    }
  for (const id of idsMj) if (!usados.has(id)) avisos.push(`Minijuego ${id}: ninguna misión lo usa`);

  // --- Cifras de Oro ---
  const idsCifra = new Set<string>();
  for (const x of c.cifras ?? []) {
    const donde = `Cifra ${x.id}`;
    if (idsCifra.has(x.id)) errores.push(`${donde}: id repetido`);
    idsCifra.add(x.id);
    if (!cfg.unidades.some((u) => u.num === x.unidad)) errores.push(`${donde}: la unidad ${x.unidad} no existe`);
    if (normalizar(x.cifra).length > M.cifraAncho) errores.push(`${donde}: "${x.cifra}" pasa de ${M.cifraAncho} caracteres`);
    if (normalizar(x.texto).length > M.cifraTexto) errores.push(`${donde}: "${x.texto}" pasa de ${M.cifraTexto} caracteres`);
    for (const t of [x.cifra, x.texto])
      if (normalizar(t).split('?').length > t.split('?').length) errores.push(`${donde}: "${t}" usa un carácter que la fuente no tiene`);
    if (!x.preguntas?.length) errores.push(`${donde}: no tiene preguntas`);
    for (const id of x.preguntas ?? []) {
      const p = c.preguntas.find((q) => q.id === id);
      if (!p) errores.push(`${donde}: la pregunta ${id} no existe`);
      else if (p.unidad !== x.unidad) errores.push(`${donde}: la pregunta ${id} es de otra unidad`);
    }
  }

  return { errores, avisos, cobertura };
}

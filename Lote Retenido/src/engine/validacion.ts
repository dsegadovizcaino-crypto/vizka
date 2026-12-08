// Validador de contenido (npm run validar). Puro: sirve para el script y para los tests.
import { erroresTema, TEMAS } from './systems/musica.ts';
import { NOMBRES_TILES } from '../art/tiles.ts';
import { NOMBRES_ICONOS } from '../art/iconos.ts';
import { PRACTICA_LIMITES } from './practicar.ts';
import { envolver, normalizar } from './texto.ts';
import { MINIJUEGO_LIMITES } from './minijuegos.ts';
import { cumpleFiltro } from './contenido.ts';
import type { Contenido, Mecanica } from './tipos.ts';
import { ALINEAR, casiIgual, comprobarAjuste, evaluar, formatearConSigno, IGUALAR, lecturasMeseta, resolverProblema, resultadosCrono, tiemposMeseta } from './mecanicas.ts';
import { MECANICA_LIMITES as ML } from './mecanica-limites.ts';

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' };

/** Primer número de una opción («6,022 × 10²³ g», «−248 K», «Iónico (Δ = 3,2)»); null si no hay. */
export function numeroDeOpcion(texto: string): number | null {
  const m = /([+\-−]?\d+(?:,\d+)?)(?:\s*[×x·]\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(texto);
  if (!m) return null;
  const base = parseFloat(m[1].replace('−', '-').replace(',', '.'));
  const exp = m[2] ? parseInt([...m[2]].map((c) => SUP[c]).join(''), 10) : 0;
  return base * 10 ** exp;
}

/**
 * Recalcula una pregunta de cálculo desde sus datos: la opción correcta debe dar el resultado (±2 %) y
 * ningún distractor puede dar ese mismo valor, salvo que diga otra conclusión (p. ej. «Covalente» vs «Iónico»).
 */
export function revisarCalculo(p: { opciones: string[]; correcta: number; calculo?: { datos: Record<string, number>; expr: string; valores?: (number | null)[] } }): string[] {
  const c = p.calculo;
  if (!c) return ['sin datos de cálculo'];
  let r: number;
  try { r = evaluar(c.expr, c.datos); } catch (e) { return [`la operación "${c.expr}" no se puede calcular (${(e as Error).message})`]; }
  if (!Number.isFinite(r)) return [`la operación "${c.expr}" no da un número`];
  if (c.valores && c.valores.length !== p.opciones.length) return ['"valores" debe tener un valor por opción'];
  const val = p.opciones.map((o, i) => (c.valores ? c.valores[i] : numeroDeOpcion(o)));
  const igual = (v: number) => (r === 0 ? Math.abs(v) < 1e-9 : casiIgual(v, r, 0.02));
  const sinNum = (t: string) => t.replace(/[+\-−]?\d+(?:,\d+)?(?:\s*[×x·]\s*10[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g, '#').trim();
  const out: string[] = [];
  const ok = val[p.correcta];
  if (ok == null) out.push('la opción correcta no tiene un valor numérico');
  else if (!igual(ok)) out.push(`la opción correcta dice ${ok} pero los datos dan ${+r.toPrecision(4)}`);
  p.opciones.forEach((o, i) => {
    const v = val[i];
    if (i === p.correcta || v == null) return;
    if (igual(v) && sinNum(o) === sinNum(p.opciones[p.correcta])) out.push(`el distractor «${o}» da el mismo valor que la respuesta`);
  });
  return out;
}

export interface Informe {
  errores: string[];
  avisos: string[];
  cobertura: { unidad: number; apartado: string; preguntas: number }[];
}

/** Límites de pantalla (240×160 con fuente de 6 px): caracteres por línea y líneas máximas. */
export const LIMITES = {
  enunciado: { ancho: 37, lineas: 5 },
  opcion: { ancho: 35, lineas: 2 },
  explicacion: { ancho: 36, lineas: 6 },
  dialogo: { ancho: 31 },
};

const ACCIONES = /^((mision|practica):[\w.]+|dialogo:[\w.-]+|turno-noche|ficha|manual|creditos|flag:[\w.-]+)$/;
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
    if (p.tipo && !['concepto', 'dato', 'calculo', 'caso', 'nomenclatura'].includes(p.tipo)) errores.push(`${donde}: tipo desconocido "${p.tipo}"`);
    if (p.tipo === 'calculo' && !p.formula) errores.push(`${donde}: las preguntas de cálculo necesitan "formula"`);
    if (p.tipo === 'calculo') {
      if (!p.calculo) errores.push(`${donde}: las preguntas de cálculo necesitan "calculo" (datos y operación)`);
      else for (const e of revisarCalculo(p)) errores.push(`${donde}: ${e}`);
    }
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
    if (con.mecanica) validarMecanica(con.mecanica, donde, errores);
    else if (!['balda', 'sello', 'boton'].includes(con.estilo)) errores.push(`${donde}: estilo desconocido "${con.estilo}"`);
    if ((con.nombre ?? '').length > L.nombreAncho) errores.push(`${donde}: el nombre es demasiado largo`);
    if (!c.personajes[con.demo?.quien]) errores.push(`${donde}: la demostración la hace un personaje que no existe`);
    if (!cabe(con.demo?.texto ?? '', L.mensajeAncho, L.mensajeLineas)) errores.push(`${donde}: la frase de la demostración no cabe (máx. ${L.mensajeLineas} líneas)`);
    if (!con.mecanica && (con.destinos ?? []).length < 2) errores.push(`${donde}: necesita al menos 2 destinos`);
    for (const d of con.destinos ?? [])
      if (!cabe(d.texto, L.destinoAncho, L.destinoLineas)) errores.push(`${donde}: el destino "${d.texto}" no cabe`);
    if (!con.mecanica && (con.objetos ?? []).length < 3) errores.push(`${donde}: necesita al menos 3 objetos para practicar`);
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
      const min = a.id.includes('.') ? (cfg.cobertura?.apartado ?? 4) : (cfg.cobertura?.introduccion ?? cfg.cobertura?.apartado ?? 4);
      if (n < min) avisos.push(`Cobertura: UD${u.num} apartado ${a.id} tiene ${n} pregunta(s) (mínimo ${min})`);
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
      if (acc) for (const a of acc.split(',')) {
        if (!ACCIONES.test(a.trim())) errores.push(`Diálogo ${id}: acción desconocida "${a}"`);
        else if (a.trim().startsWith('dialogo:') && !c.dialogos[a.trim().slice(8)]) errores.push(`Diálogo ${id}: la acción "${a}" abre un diálogo que no existe`);
        else if (/^(mision|practica):/.test(a.trim()) && !c.niveles.misiones.some((m) => m.id === a.trim().split(':')[1])) errores.push(`Diálogo ${id}: la acción "${a}" lanza una misión que no existe`);
      }
    }
    for (const o of d.eleccion?.opciones ?? []) if (o.si && !condicionValida(o.si)) errores.push(`Diálogo ${id}: condición desconocida "${o.si}"`);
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
    if (mapa.musica && !TEMAS[mapa.musica] && !cfg.musica?.[mapa.musica]) errores.push(`Mapa ${id}: el tema de música "${mapa.musica}" no existe`);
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
  for (const t of (c.config.fondoTitulo ?? []).flat())
    if (!NOMBRES_TILES.includes(t)) errores.push(`Fondo del título: el tile "${t}" no existe`);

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
    } else if (mj.tipo === 'clasificar') {
      const gs = mj.grupos ?? [], its = mj.items ?? [];
      if (gs.length < M.minGrupos || gs.length > M.maxGrupos) errores.push(`${donde}: debe tener de ${M.minGrupos} a ${M.maxGrupos} cubetas`);
      for (const g of gs) if (!cabeMj(g, M.grupoAncho, 1)) errores.push(`${donde}: la cubeta "${g}" no cabe en una línea`);
      if (its.length < M.minTarjetas || its.length > M.maxTarjetas) errores.push(`${donde}: debe tener de ${M.minTarjetas} a ${M.maxTarjetas} tarjetas`);
      gs.forEach((g, k) => { if (!its.some((i) => i.grupo === k)) errores.push(`${donde}: la cubeta "${g}" se queda vacía`); });
      for (const i of its) {
        if (!Number.isInteger(i.grupo) || i.grupo < 0 || i.grupo >= gs.length) errores.push(`${donde}: la tarjeta "${i.texto}" va a una cubeta que no existe`);
        if (!cabeMj(i.texto, M.tarjetaAncho, M.tarjetaLineas)) errores.push(`${donde}: la tarjeta "${i.texto}" no cabe`);
        if (!cabeMj(i.porque, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la explicación de "${i.texto}" no cabe`);
      }
    } else if (mj.tipo === 'formula') {
      const fs = mj.formulas ?? [];
      if (fs.length < M.minFormulas || fs.length > M.maxFormulas) errores.push(`${donde}: debe tener de ${M.minFormulas} a ${M.maxFormulas} fórmulas`);
      for (const f of fs) {
        const huecos = f.plantilla.split('_').length - 1;
        if (huecos < 1 || huecos !== f.huecos.length) errores.push(`${donde}: "${f.plantilla}" tiene ${huecos} huecos y ${f.huecos.length} fichas`);
        // ancho con cada hueco ocupado por su ficha (+2 de margen)
        let i = 0;
        const llena = f.plantilla.replace(/_/g, () => `[${f.huecos[i++] ?? ''}]`);
        if (normalizar(llena).length > M.formulaAncho) errores.push(`${donde}: la fórmula "${f.plantilla}" no cabe`);
        if (!cabeMj(f.nombre, M.formulaAncho, 1)) errores.push(`${donde}: el nombre "${f.nombre}" no cabe en una línea`);
        const fichas = [...f.huecos, ...f.senuelos];
        if (!f.senuelos.length || fichas.length > M.maxFichas) errores.push(`${donde}: "${f.plantilla}" necesita 1 o más señuelos y como mucho ${M.maxFichas} fichas`);
        for (const t of fichas) if (normalizar(t).length > M.fichaAncho) errores.push(`${donde}: la ficha "${t}" pasa de ${M.fichaAncho} letras`);
        for (const t of f.senuelos) if (f.huecos.includes(t)) errores.push(`${donde}: el señuelo "${t}" también es la respuesta de un hueco`);
        if (!cabeMj(f.porque, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la explicación de "${f.plantilla}" no cabe`);
      }
    } else if (mj.tipo === 'intruso') {
      const rs = mj.rondas ?? [];
      if (rs.length < M.minRondas || rs.length > M.maxRondas) errores.push(`${donde}: debe tener de ${M.minRondas} a ${M.maxRondas} rondas`);
      for (const r of rs) {
        if (r.items.length !== 4 || new Set(r.items).size !== 4) errores.push(`${donde}: cada ronda lleva 4 tarjetas distintas`);
        if (!r.items.includes(r.intruso)) errores.push(`${donde}: el intruso "${r.intruso}" no está entre las tarjetas`);
        for (const t of r.items) if (!cabeMj(t, M.intrusoAncho, M.intrusoLineas)) errores.push(`${donde}: la tarjeta "${t}" no cabe`);
        if (!cabeMj(r.porque, M.mensajeAncho, M.mensajeLineas)) errores.push(`${donde}: la explicación del intruso "${r.intruso}" no cabe`);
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

  // --- Fórmulas de Oro ---
  const idsFormula = new Set<string>();
  for (const x of c.formulas ?? []) {
    const donde = `Fórmula ${x.id}`;
    if (idsFormula.has(x.id)) errores.push(`${donde}: id repetido`);
    idsFormula.add(x.id);
    if (!cfg.unidades.some((u) => u.num === x.unidad)) errores.push(`${donde}: la unidad ${x.unidad} no existe`);
    if (normalizar(x.formula).length > M.formulaOroAncho) errores.push(`${donde}: "${x.formula}" pasa de ${M.formulaOroAncho} caracteres`);
    if (normalizar(x.texto).length > M.formulaOroTexto) errores.push(`${donde}: "${x.texto}" pasa de ${M.formulaOroTexto} caracteres`);
    for (const t of [x.formula, x.texto])
      if (normalizar(t).split('?').length > t.split('?').length) errores.push(`${donde}: "${t}" usa un carácter que la fuente no tiene`);
    if (!x.preguntas?.length) errores.push(`${donde}: no tiene preguntas`);
    for (const id of x.preguntas ?? []) if (!c.preguntas.some((q) => q.id === id)) errores.push(`${donde}: la pregunta ${id} no existe`);
  }

  // --- Expedientes ---
  const idsExp = new Set<string>();
  for (const x of c.expedientes ?? []) {
    const donde = `Expediente ${x.id}`;
    if (idsExp.has(x.id)) errores.push(`${donde}: id repetido`);
    idsExp.add(x.id);
    if (normalizar(`${x.id} ${x.titulo}`).length > M.expedienteTitulo + 4) errores.push(`${donde}: el título pasa de ${M.expedienteTitulo} caracteres`);
    for (const [k, t] of [['temario', x.temario], ['juego', x.juego]] as const) {
      if (envolver(t, M.expedienteAncho).length > M.expedienteLineas) errores.push(`${donde}: "${k}" pasa de ${M.expedienteLineas} líneas`);
      if (normalizar(t).split('?').length > t.split('?').length) errores.push(`${donde}: "${k}" usa un carácter que la fuente no tiene`);
    }
    if (x.si && !condicionValida(x.si)) errores.push(`${donde}: condición desconocida "${x.si}"`);
  }
  for (const [nombre, t] of Object.entries(cfg.musica ?? {})) for (const e of erroresTema(t)) errores.push(`Música ${nombre}: ${e}`);
  if (cfg.auditoriaSi && !condicionValida(cfg.auditoriaSi)) errores.push(`Config: condición desconocida "${cfg.auditoriaSi}" en auditoriaSi`);

  return { errores, avisos, cobertura };
}

/** Comprueba los datos de una mecánica nueva: textos que caben y soluciones coherentes. */
function validarMecanica(m: Mecanica, donde: string, errores: string[]): void {
  const cabe = (t: string, ancho: number, lineas: number) => envolver(t, ancho).length <= lineas;
  const tubi = (t: string | undefined, que: string) => {
    if (!t?.trim()) errores.push(`${donde}: falta la explicación de Tubi (${que})`);
    else if (!cabe(t, ML.mensajeAncho, ML.mensajeLineas)) errores.push(`${donde}: la explicación de Tubi (${que}) no cabe en 2 líneas`);
  };
  if (!m.rondas?.length) return void errores.push(`${donde}: la mecánica no tiene rondas`);
  if (m.tipo === 'calcular') {
    m.rondas.forEach((r, i) => {
      const q = `ronda ${i + 1}`;
      if (!cabe(r.enunciado, ML.enunciadoAncho, ML.enunciadoLineas)) errores.push(`${donde}: el enunciado de la ${q} pasa de 3 líneas`);
      if (r.formulas.length < 3 || r.formulas.length > 4) errores.push(`${donde}: la ${q} debe ofrecer 3 o 4 fórmulas`);
      if (r.correcta < 0 || r.correcta >= r.formulas.length) errores.push(`${donde}: la ${q} tiene mal "correcta"`);
      tubi(r.porqueFormula, `fórmula, ${q}`);
      if (r.datos.length > 4) errores.push(`${donde}: la ${q} tiene más de 4 datos`);
      for (const h of r.huecos) {
        const d = r.datos[h.dato];
        if (!d) errores.push(`${donde}: el hueco ${h.variable} de la ${q} apunta a un dato que no existe`);
        else if (d.unidad !== h.unidad && !m.conversiones.some((c) => c.de === d.unidad && c.a === h.unidad))
          errores.push(`${donde}: falta la conversión ${d.unidad} → ${h.unidad} (${q})`);
      }
      const buenos = r.resultados.filter((x) => x.ok);
      if (buenos.length !== 1) errores.push(`${donde}: la ${q} debe tener exactamente un resultado correcto`);
      if (r.resultados.length !== 4) errores.push(`${donde}: la ${q} debe tener 4 resultados`);
      for (const x of r.resultados) if (!x.ok) tubi(x.porque, `resultado "${x.texto}", ${q}`);
      try {
        const v = resolverProblema(r, m.conversiones);
        if (buenos[0]?.valor === undefined || !casiIgual(v, buenos[0].valor, 0.02))
          errores.push(`${donde}: en la ${q} la fórmula da ${v.toPrecision(4)} y el resultado correcto dice ${buenos[0]?.valor}`);
      } catch (e) {
        errores.push(`${donde}: la expresión de la ${q} falla: ${(e as Error).message}`);
      }
    });
  } else if (m.tipo === 'construir') {
    m.rondas.forEach((r, i) => {
      const q = `ronda ${i + 1}`;
      const todos = [...r.piezas, ...r.trampas.map((t) => t.pieza)];
      if (new Set(todos).size !== todos.length) errores.push(`${donde}: hay bloques repetidos en la ${q}`);
      if (todos.length > 9) errores.push(`${donde}: la ${q} tiene más de 9 bloques`);
      tubi(r.porqueOrden, `orden, ${q}`);
      for (const t of r.trampas) tubi(t.porque, `bloque "${t.pieza}", ${q}`);
      if (r.piezas.join(r.union ?? ' ').length > 36) errores.push(`${donde}: el resultado de la ${q} no cabe en una línea`);
      if (r.de.length > ML.enunciadoAncho) errores.push(`${donde}: «${r.de}» (ronda ${i + 1}) no cabe en una línea`);
    });
  } else if (m.tipo === 'ajustar') {
    m.rondas.forEach((r, i) => {
      const q = `ronda ${i + 1}`;
      if (r.solucion.length !== r.reactivos.length + r.productos.length) errores.push(`${donde}: la solución de la ${q} no tiene un coeficiente por especie`);
      else if (!comprobarAjuste(r.reactivos, r.productos, r.solucion).ok) errores.push(`${donde}: la solución de la ${q} no está ajustada o no es la mínima`);
      if (r.solucion.some((c) => c > (m.maximo ?? 9))) errores.push(`${donde}: la ${q} necesita coeficientes mayores que el máximo de las ruedas`);
      tubi(r.consejo, `consejo, ${q}`);
    });
  } else if (m.tipo === 'valorar') {
    tubi(m.porqueAntes, 'antes del viraje');
    tubi(m.porquePasado, 'pasarse');
    tubi(m.porqueMenisco, 'menisco');
    for (const e of m.calculo.errores) tubi(e.porque, `cálculo "${e.expr}"`);
    m.rondas.forEach((r, i) => {
      if (r.veq <= 0 || r.veq >= m.bureta) errores.push(`${donde}: el volumen de equivalencia de la ronda ${i + 1} no cabe en la bureta`);
      try {
        evaluar(m.calculo.expr, { ...r.datos, V: r.veq });
        for (const e of m.calculo.errores) evaluar(e.expr, { ...r.datos, V: r.veq });
      } catch (e) {
        errores.push(`${donde}: el cálculo de la ronda ${i + 1} falla: ${(e as Error).message}`);
      }
    });
  } else if (m.tipo === 'trazar') {
    const ids = new Set([...m.diagrama.nodos.map((n) => n.id), ...m.diagrama.corrientes.map((c) => c.id)]);
    m.rondas.forEach((t, i) => {
      const q = `tarea ${i + 1}`;
      if (!cabe(t.pregunta, 38, 2)) errores.push(`${donde}: la pregunta de la ${q} pasa de 2 líneas`);
      tubi(t.porque, q);
      if (t.tipo === 'senalar' && !ids.has(t.correcta)) errores.push(`${donde}: la ${q} señala "${t.correcta}", que no está en el plano`);
      if (t.tipo === 'elegir' && (t.correcta < 0 || t.correcta >= t.opciones.length || t.opciones.length > 4)) errores.push(`${donde}: la ${q} tiene mal las opciones`);
    });
  } else if (m.tipo === 'medir' && m.modo === 'cronometro') {
    tubi(m.porqueAntes, 'pulsar antes de la marca');
    tubi(m.porqueTarde, 'pulsar tarde en la marca');
    tubi(m.porqueResultado, 'elegir mal el resultado');
    if (!cabe(`${m.formula}: ¿cuánto sale?`, 38, 1)) errores.push(`${donde}: la fórmula "${m.formula}" es demasiado larga`);
    m.rondas.forEach((r, i) => {
      const q = `ronda ${i + 1}`;
      if (!cabe(r.situacion, 38, 2)) errores.push(`${donde}: la situación de la ${q} pasa de 2 líneas`);
      if (!(r.constante > 0) || !(r.t > 0)) errores.push(`${donde}: la ${q} necesita constante y tiempo positivos`);
      if (!cabe(`${r.nombreConstante} = ${r.constante} ${r.unidadConstante}`, 22, 1)) errores.push(`${donde}: la constante de la ${q} no cabe en una línea`);
      if (resultadosCrono(m, r, r.t).length < 3) errores.push(`${donde}: la ${q} tiene menos de 3 resultados distintos`);
    });
  } else if (m.tipo === 'medir' && (m.modo === 'alinear' || m.modo === 'igualar')) {
    // La pregunta que sigue a la lectura (común a los dos modos)
    const lecturaPregunta = (r: { pregunta: string; opciones: string[]; porque: string }, q: string) => {
      if (!cabe(r.pregunta, 38, 2)) errores.push(`${donde}: la pregunta de la ${q} pasa de 2 líneas`);
      if (r.opciones.length < 2 || r.opciones.length > 4) errores.push(`${donde}: la ${q} necesita de 2 a 4 opciones`);
      if (new Set(r.opciones).size !== r.opciones.length) errores.push(`${donde}: la ${q} tiene opciones repetidas`);
      for (const o of r.opciones) if (o.length > 30) errores.push(`${donde}: la opción "${o}" de la ${q} es demasiado larga (máx. 30)`);
      tubi(r.porque, `elegir mal en la ${q}`);
    };
    if (m.modo === 'alinear') {
      tubi(m.porqueFranja, 'pulsar con la franja de color');
      tubi(m.porqueCruz, 'pulsar con el borde fuera de la cruz');
      m.rondas.forEach((r, i) => {
        const q = `ronda ${i + 1}`;
        if (!cabe(r.situacion, 38, 2)) errores.push(`${donde}: la situación de la ${q} pasa de 2 líneas`);
        if (!Number.isInteger(r.franja) || r.franja === 0 || Math.abs(r.franja) > ALINEAR.maxFranja) errores.push(`${donde}: la franja de la ${q} debe ser un entero de −5 a 5 distinto de 0`);
        if (Math.abs(r.borde) < ALINEAR.minBorde || Math.abs(r.borde) > ALINEAR.maxBorde) errores.push(`${donde}: el borde de la ${q} debe estar entre 8 y 40 px de la cruz`);
        if (!cabe(`${m.magnitud} = ${r.valor.toFixed(m.decimales)}`, 38, 1)) errores.push(`${donde}: la lectura de la ${q} no cabe`);
        lecturaPregunta(r, q);
      });
    } else {
      tubi(m.porqueDesigual, 'pulsar con los semicampos distintos');
      tubi(m.porqueClaro, 'pulsar en el punto falso (claro)');
      m.rondas.forEach((r, i) => {
        const q = `ronda ${i + 1}`;
        if (!cabe(r.situacion, 38, 2)) errores.push(`${donde}: la situación de la ${q} pasa de 2 líneas`);
        if (Math.abs(r.valor) > 85) errores.push(`${donde}: el ángulo de la ${q} debe estar entre −85 y 85`);
        if (Math.abs(r.inicio) > IGUALAR.limite || Math.abs(r.inicio - r.valor) < 5) errores.push(`${donde}: el analizador de la ${q} debe empezar entre −90 y 90 y a 5° o más del valor`);
        if (!cabe(`${m.magnitud} = ${formatearConSigno(r.valor, m.decimales)}${m.unidad}`, 38, 1)) errores.push(`${donde}: la lectura de la ${q} no cabe`);
        lecturaPregunta(r, q);
      });
    }
  } else if (m.tipo === 'medir') {
    if (m.modo !== 'meseta') errores.push(`${donde}: modo de Medir desconocido "${(m as { modo: string }).modo}"`);
    tubi(m.porqueAntes, 'pulsar antes de la meseta');
    tubi(m.porqueSub, 'pulsar en el subenfriamiento');
    tubi(m.porqueTarde, 'pulsar tarde');
    tubi(m.porqueLectura, 'leer mal la meseta');
    m.rondas.forEach((r, i) => {
      const q = `ronda ${i + 1}`;
      if (!cabe(r.situacion, 38, 2)) errores.push(`${donde}: la situación de la ${q} pasa de 2 líneas`);
      if (!r.pendiente || Math.sign(r.Tm - r.T0) !== Math.sign(r.pendiente)) errores.push(`${donde}: en la ${q} la curva no va de T0 hacia Tm (revisa el signo de la pendiente)`);
      if (r.sub < 0) errores.push(`${donde}: el subenfriamiento de la ${q} no puede ser negativo`);
      if (r.duracion < 1.5) errores.push(`${donde}: la meseta de la ${q} dura menos de 1,5 s (no se podría pulsar a tiempo)`);
      if (r.pendiente && tiemposMeseta(r).t3 > 14) errores.push(`${donde}: la ${q} dura más de 14 s hasta el final de la meseta`);
      if (lecturasMeseta(m, r).length < 3) errores.push(`${donde}: la ${q} tiene menos de 3 lecturas distintas`);
    });
  } else errores.push(`${donde}: mecánica desconocida`);
}

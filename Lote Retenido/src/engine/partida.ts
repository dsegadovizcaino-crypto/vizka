// Estado de la partida en curso y acciones que la modifican. Cada acción guarda al momento.
import { contenido } from './contenido.ts';
import { cargar, guardar, partidaNueva, borrar, type Partida } from './systems/save.ts';
import { responder } from './systems/srs.ts';
import { actualizarRacha } from './systems/stats.ts';
import { hoy } from './systems/fechas.ts';
import type { Pregunta } from './tipos.ts';
import { ensenada } from './practicar.ts';
import { cifrasNuevas, flagCifra, flagFormula, formulasNuevas, type OroNuevo } from './minijuegos.ts';

let estado: Partida | null = null;

export function partida(): Partida {
  if (!estado) throw new Error('No hay partida en curso');
  return estado;
}

export function hayPartidaGuardada(): boolean {
  return cargar(contenido().config.id) !== null;
}

export function continuar(): boolean {
  estado = cargar(contenido().config.id);
  return estado !== null;
}

export function nuevaPartida(nombre: string, aspecto: number, femenino: boolean): Partida {
  const c = contenido();
  const mapa = c.mapas[c.mapaInicial];
  estado = partidaNueva(
    nombre, aspecto, femenino,
    { mapa: mapa.id, x: mapa.inicio.x, y: mapa.inicio.y, dir: mapa.inicio.dir },
    c.config.monedas.inicial, new Date().toISOString(),
  );
  guardarYa();
  return estado;
}

export function borrarPartida(): void {
  borrar(contenido().config.id);
  estado = null;
}

export function guardarYa(): boolean {
  return estado ? guardar(contenido().config.id, estado) : false;
}

/**
 * Apunta una respuesta: evento, repaso Leitner y monedas.
 * Devuelve las «Cifras de Oro» y «Fórmulas de Oro» que se acaban de ganar con ella (3 aciertos seguidos).
 */
export function registrarRespuesta(p: Pregunta, acierto: boolean, tiempoMs: number, modo: string, actualizarSrs = true): OroNuevo[] {
  const s = partida();
  const cfg = contenido().config;
  s.eventos.push({ fecha: new Date().toISOString(), idPregunta: p.id, acierto, tiempoMs: Math.round(tiempoMs), modo });
  if (actualizarSrs) s.srs[p.id] = responder(s.srs[p.id], acierto, hoy(), cfg.srs);
  if (acierto) s.monedas += cfg.monedas.porAcierto;
  const cifras = acierto ? cifrasNuevas(contenido(), p.id, s.eventos, s.flags) : [];
  for (const x of cifras) s.flags[flagCifra(x.id)] = true;
  const formulas = acierto ? formulasNuevas(contenido(), p.id, s.eventos, s.flags) : [];
  for (const x of formulas) s.flags[flagFormula(x.id)] = true;
  guardarYa();
  return [...cifras.map((x) => ({ titulo: '¡Cifra de Oro!', valor: x.cifra })), ...formulas.map((x) => ({ titulo: '¡Fórmula de Oro!', valor: x.formula }))];
}

export function gastarMonedas(n: number): boolean {
  const s = partida();
  if (s.monedas < n) return false;
  s.monedas -= n;
  guardarYa();
  return true;
}

export function completarMision(id: string, aciertos: number, completada: boolean): void {
  const s = partida();
  const m = s.misiones[id] ?? { completada: false, mejor: 0, intentos: 0 };
  const yaEstaba = m.completada;
  m.intentos++;
  m.mejor = Math.max(m.mejor, aciertos);
  m.completada = m.completada || completada;
  s.misiones[id] = m;
  const def = contenido().niveles.misiones.find((x) => x.id === id);
  if (completada && !yaEstaba && def?.recompensa) s.monedas += def.recompensa;
  if (completada && def?.premio) s.flags[def.premio] = true;
  guardarYa();
}

export function terminarTurnoNoche(): void {
  const s = partida();
  s.racha = actualizarRacha(s.racha, hoy());
  guardarYa();
}

export function marcarFlag(f: string, v = true): void {
  partida().flags[f] = v;
  guardarYa();
}

export function leerCartel(id: string): void {
  const s = partida();
  if (!s.cartelesLeidos.includes(id)) s.cartelesLeidos.push(id);
  guardarYa();
}

/** ¿El juego ya ha enseñado lo que pide esta pregunta? (su concepto está practicado). */
export function preguntaEnsenada(id: string): boolean {
  return ensenada(contenido(), id, partida().fichas ?? []);
}

export function fichas(): string[] {
  return partida().fichas ?? [];
}

/** El concepto se ha practicado hasta dominarlo: su ficha del Manual queda desbloqueada. */
export function marcarFicha(idConcepto: string): void {
  const s = partida();
  const f = s.fichas ?? [];
  if (!f.includes(idConcepto)) f.push(idConcepto);
  s.fichas = f;
  guardarYa();
}

/**
 * Condiciones: "mision:M0", "flag:x", "leidos:prefijo:n" (n carteles leídos que empiezan por prefijo).
 * "!" delante niega; "&" une varias (todas deben cumplirse).
 */
export function cumple(cond: string | undefined): boolean {
  if (!cond) return true;
  return cond.split('&').every((c) => cumpleUna(c.trim()));
}

function cumpleUna(cond: string): boolean {
  const negada = cond.startsWith('!');
  const [tipo, valor, n] = (negada ? cond.slice(1) : cond).split(':');
  const s = partida();
  let r = false;
  if (tipo === 'mision') r = !!s.misiones[valor]?.completada;
  else if (tipo === 'flag') r = !!s.flags[valor];
  else if (tipo === 'leidos') r = s.cartelesLeidos.filter((c) => c.startsWith(valor)).length >= Number(n);
  return negada ? !r : r;
}

/** La partida en curso o, si no hay ninguna abierta (pantalla de título), la guardada. */
export function partidaParaExportar(): Partida | null {
  return estado ?? cargar(contenido().config.id);
}

/** Sustituye la partida por una importada de archivo y la guarda. */
export function usarPartidaImportada(p: Partida): boolean {
  estado = p;
  return guardarYa();
}

// npm run validar → revisa el banco de preguntas, los diálogos y los mapas de la asignatura.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { validar } from '../src/engine/validacion.ts';
import type { Contenido } from '../src/engine/tipos.ts';

const asignatura = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'fisicoquimica';
const dir = new URL(`../content/${asignatura}/`, import.meta.url);
const leer = (f: string) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const dlg = leer('dialogos.json');
const mapas: Record<string, unknown> = {};
for (const f of readdirSync(new URL('mapas/', dir))) if (f.endsWith('.json')) {
  const m = leer(`mapas/${f}`);
  mapas[m.id] = m;
}
const c = {
  config: leer('config.json'), preguntas: leer('preguntas.json'), practicas: existsSync(new URL('practicas.json', dir)) ? leer('practicas.json').conceptos : [], personajes: dlg.personajes,
  dialogos: dlg.dialogos, niveles: leer('niveles.json'), mapas, mapaInicial: 'lab_qc',
  minijuegos: existsSync(new URL('minijuegos/', dir))
    ? readdirSync(new URL('minijuegos/', dir)).filter((f) => f.endsWith('.json')).flatMap((f) => leer(`minijuegos/${f}`).minijuegos ?? [])
    : [],
  cifras: existsSync(new URL('cifras.json', dir)) ? leer('cifras.json').cifras : [],
} as Contenido;

const fase = process.argv.includes('--completo');
const objetivos = fase ? Object.fromEntries(c.config.unidades.map((u) => [u.num, u.objetivo ?? 0])) : undefined;
const inf = validar(c, objetivos);
const porUD = c.config.unidades.map((u) => `UD${u.num}: ${c.preguntas.filter((p) => p.unidad === u.num).length}/${u.objetivo ?? '?'}`);

console.log(`\nVALIDADOR · ${c.config.titulo}`);
console.log(`Preguntas: ${c.preguntas.length}  (${porUD.join(' · ')})`);
const avisosCobertura = inf.avisos.filter((a) => a.startsWith('Cobertura'));
const otrosAvisos = inf.avisos.filter((a) => !a.startsWith('Cobertura'));
for (const a of otrosAvisos) console.log(`  AVISO  ${a}`);
if (avisosCobertura.length) console.log(`  AVISO  ${avisosCobertura.length} apartados con menos de lo exigido (normal en UD2-UD6 hasta completar las fases 2-5; usa --completo para ver el detalle)`);
if (fase) for (const a of avisosCobertura) console.log(`  AVISO  ${a}`);
for (const e of inf.errores) console.log(`  ERROR  ${e}`);
console.log(inf.errores.length ? `\n✘ ${inf.errores.length} error(es). Corrígelos antes de jugar.\n` : '\n✔ Sin errores.\n');
process.exit(inf.errores.length ? 1 : 0);

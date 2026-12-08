// Fechas como texto 'AAAA-MM-DD' (día local). Se calculan en UTC para evitar líos con el horario de verano.

export function aISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

function aUTC(iso: string): number {
  const [a, m, d] = iso.split('-').map(Number);
  return Date.UTC(a, m - 1, d);
}

export function sumarDias(iso: string, dias: number): string {
  const t = new Date(aUTC(iso) + dias * 86400000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/** Días que van de `desde` a `hasta` (positivo si `hasta` es posterior). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aUTC(hasta) - aUTC(desde)) / 86400000);
}

let hoyForzado: string | null = null;

/** Para probar: fuerza el día de hoy (por ejemplo con ?dia=2026-12-10 en la URL). */
export function forzarHoy(iso: string | null): void {
  hoyForzado = iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null;
}

export function hoy(): string {
  return hoyForzado ?? aISO(new Date());
}

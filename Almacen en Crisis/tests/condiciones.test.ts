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
    expect(cumple('mision:M0')).toBe(false);
    expect(cumple('!mision:M0')).toBe(true);
    completarMision('M0', 8, true);
    expect(cumple('mision:M0&!mision:M1.1')).toBe(true);
    expect(cumple('mision:M0&mision:M1.1')).toBe(false);
  });

  it('carteles leídos por prefijo', () => {
    for (const f of ['fallo_a', 'fallo_b', 'otro']) leerCartel(f);
    expect(cumple('leidos:fallo_:2')).toBe(true);
    expect(cumple('leidos:fallo_:3')).toBe(false);
    expect(cumple('!leidos:fallo_:8')).toBe(true);
  });

  it('superar la pre-auditoría da el sello', () => {
    completarMision('P1', 12, true);
    expect(partida().flags.sello_1).toBe(true);
    expect(cumple('mision:P1')).toBe(true);
  });

  it('la Zona 2 se abre con la pre-auditoría 1 y P2 da el segundo sello', () => {
    const puerta = contenidoActivo.mapas.patio.puertas.find((p) => p.destino?.mapa === 'sala')!;
    expect(cumple(puerta.si)).toBe(false);
    completarMision('P1', 12, true);
    expect(cumple(puerta.si)).toBe(true);
    completarMision('P2', 10, true);
    expect(partida().flags.sello_2).toBe(true);
  });
});

// npm run marca → genera los PNG del logo VIZKA y los iconos de la app.
// Salida: src/art/brand/*.png (logo 1×, 4×, 8× en fondo claro y oscuro) y public/icons/k-*.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { icono, logo, MARCA } from '../src/art/brand/logo.ts';
import { png } from './png.ts';

const marca = new URL('../src/art/brand/', import.meta.url);
const iconos = new URL('../public/icons/', import.meta.url);
mkdirSync(iconos, { recursive: true });

for (const escala of [1, 4, 8]) {
  for (const [nombre, fondo] of [['claro', MARCA.crema], ['oscuro', MARCA.contorno]] as const) {
    const img = logo(escala, fondo);
    writeFileSync(new URL(`vizka-logo-${escala}x-${nombre}.png`, marca), png(img.ancho, img.alto, img.datos));
  }
  const t = logo(escala);
  writeFileSync(new URL(`vizka-logo-${escala}x-transparente.png`, marca), png(t.ancho, t.alto, t.datos));
}
for (const lado of [16, 32, 192, 512]) {
  const img = icono(lado);
  const datos = png(img.ancho, img.alto, img.datos);
  writeFileSync(new URL(`vizka-k-${lado}.png`, marca), datos);
  writeFileSync(new URL(`k-${lado}.png`, iconos), datos);
}
console.log('Marca VIZKA generada en src/art/brand/ y public/icons/');

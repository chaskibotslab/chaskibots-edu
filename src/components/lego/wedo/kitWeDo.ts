/**
 * El kit WeDo 2.0 para la pestaña «Construir»: sus piezas reales (public/ldraw/piezas, empaquetadas por
 * scripts/ldraw/packpiezas.js) y las guías de sus modelos. Lo usa el mismo catálogo del EV3.
 */
import type { KitCat } from '../CatalogoEV3'
import { GUIAS_WEDO } from './guiasWeDo'

export const KIT_WEDO: KitCat = {
  nombre: 'LEGO WeDo 2.0',
  titulo: 'Construir WeDo 2.0',
  sigla: 'WEDOC',
  grupos: [
    { grupo: 'Electrónica', items: [
      { tipo: 'hub_wedo', nombre: 'Smart Hub', emoji: '🧠' },
      { tipo: 'motor_wedo', nombre: 'Motor mediano', emoji: '⚙️' },
      { tipo: 'sensor_mov', nombre: 'Sensor de movimiento', emoji: '👋' },
      { tipo: 'sensor_inc', nombre: 'Sensor de inclinación', emoji: '📐' },
    ] },
    { grupo: 'Ladrillos', items: [
      { tipo: 'technic_1x12', nombre: 'Viga con agujeros 1×12', emoji: '🟩' },
      { tipo: 'ladrillo_2x6', nombre: 'Ladrillo 2×6', emoji: '🧱' },
      { tipo: 'ladrillo_2x4', nombre: 'Ladrillo 2×4', emoji: '🧱' },
    ] },
    { grupo: 'Placas', items: [
      { tipo: 'base_8x16', nombre: 'Placa base 8×16', emoji: '⬜' },
      { tipo: 'base_6x16', nombre: 'Placa base 6×16', emoji: '⬜' },
      { tipo: 'base_6x12', nombre: 'Placa base 6×12', emoji: '⬜' },
      { tipo: 'placa_2x10', nombre: 'Placa 2×10', emoji: '➖' },
      { tipo: 'placa_2x8', nombre: 'Placa 2×8', emoji: '➖' },
      { tipo: 'placa_2x6', nombre: 'Placa 2×6', emoji: '➖' },
      { tipo: 'placa_2x2', nombre: 'Placa 2×2', emoji: '▫️' },
      { tipo: 'placa_agujeros', nombre: 'Placa con agujeros 2×4', emoji: '🔳' },
      { tipo: 'placa_redonda', nombre: 'Placa redonda con cruz', emoji: '🟠' },
      { tipo: 'patin', nombre: 'Patín redondo', emoji: '⚪' },
    ] },
    { grupo: 'Ejes y seguros', items: [
      { tipo: 'eje_2', nombre: 'Eje 2', emoji: '📏' },
      { tipo: 'eje_3', nombre: 'Eje 3', emoji: '📏' },
      { tipo: 'eje_5', nombre: 'Eje 5', emoji: '📏' },
      { tipo: 'eje_12', nombre: 'Eje 12', emoji: '📏' },
      { tipo: 'buje', nombre: 'Buje', emoji: '⭕' },
      { tipo: 'buje_medio', nombre: 'Medio buje', emoji: '🔘' },
    ] },
    { grupo: 'Ruedas y engranajes', items: [
      { tipo: 'rueda_wedo', nombre: 'Rueda', emoji: '🛞' },
      { tipo: 'engranaje_8', nombre: 'Engranaje 8', emoji: '⚙️' },
      { tipo: 'engranaje_24', nombre: 'Engranaje 24', emoji: '⚙️' },
      { tipo: 'engranaje_40', nombre: 'Engranaje 40', emoji: '⚙️' },
      { tipo: 'tornillo', nombre: 'Tornillo sin fin', emoji: '🌀' },
    ] },
  ],
  guias: GUIAS_WEDO.map(g => ({ id: g.id, nombre: g.nombre, emoji: g.emoji, archivo: g.archivo, simulable: true, pasos: g.pasos })),
}

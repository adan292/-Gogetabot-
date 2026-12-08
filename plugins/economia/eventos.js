// Zyrix Bot © Axelix09
import { ITEMS, dinero } from '../../src/economia.js'
import { chica, cursiva, negrita } from '../../src/ui.js'
import { CAT, titulo } from './_economia.js'

const lineas = [
  ['💥', 'MERCADO DE APUESTAS', 'De vez en cuando el mercado se agita: PÁNICO multiplica x2 los premios de apostar, ruleta y slots por 1 hora, y FIESTA multiplica x3 por 30 minutos. Perder sigue costando lo normal, así que cuando haya evento... ¡apostá! Consultá el estado con mercado.'],
  ['⛏️', 'HALLAZGOS Y RIESGOS', 'La gema de minar y el cofre de pescar a veces traen un ítem de regalo en vez de monedas. Pero ojo: la mina puede derrumbarse (perdés unas monedas), el cliente del trabajo puede no aparecer y el pez grande puede escaparse. Nunca se gana siempre.'],
  ['🎁', 'RACHA DEL DIARIO', 'El diario se renueva a medianoche. Cada día seguido suma 25 monedas extra de bonus (hasta x10). Si un día se te corta la racha y tenés un Escudo de racha, se consume solo y tu racha sobrevive.'],
  ['🚔', 'CÁRCEL', 'Si te agarran robando, pagás una multa del 15% de tu efectivo y quedás 15 minutos tras las rejas: no podés trabajar, minar, pescar, cazar ni volver a robar. Balance e inventario te muestran cuánto falta.']
]

export default {
  nombres: ['eventos', 'evento'],
  reaccion: '🎊',
  ...CAT,
  descripcion: 'explica todos los eventos y sorpresas de la economía',
  ejecutar: (m) => {
    const tienda = Object.values(ITEMS).map((item) => `${item.icono} ${item.nombre} (${dinero(item.precio)}) — ${item.detalle}`).join('\n')
    return m.reply([
      titulo('🎊', 'EVENTOS DE LA ECONOMÍA'),
      ...lineas.map(([icono, nombre, texto]) => `${icono} ${negrita(nombre)}\n${cursiva(chica(texto))}`),
      `${titulo('🛒', 'ÍTEMS DE LA TIENDA')}\n${chica(tienda)}`,
      cursiva(chica('Los eventos aparecen solos: avisamos por acá cuando empiecen. 📈'))
    ].join('\n\n'))
  }
}

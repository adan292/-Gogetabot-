// Zyrix Bot © Axelix09
import { tarjeta, negrita } from '../../src/ui.js'
import { pedirJson } from '../../src/util.js'
import { plata } from './_internet.js'

export default {
  nombres: ['dolar', 'dólar'],
  reaccion: '💵',
  descripcion: 'cotización del dólar',
  categoria: 'utilidad',
  espera: 10,
  ejecutar: async (m) => {
    const d = await pedirJson('https://dolarapi.com/v1/dolares').catch(() => null)
    if (!Array.isArray(d) || !d.length) return m.reply('No pude consultar las cotizaciones ahora.')
    const lineas = d.map((x) => `💵 ${negrita(x.nombre || x.casa)}: ${plata(x.compra)} / ${plata(x.venta)}`)
    await m.reply(`${tarjeta('Dólar (compra / venta)', lineas)}\n_Fuente: dolarapi.com_`)
  }
}

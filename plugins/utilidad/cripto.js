// Zyrix Bot © Axelix09
import { tarjeta, negrita } from '../../src/ui.js'
import { pedirJson } from '../../src/util.js'
import { plata } from './_internet.js'

const CRIPTOS = { btc: 'bitcoin', eth: 'ethereum', usdt: 'tether', sol: 'solana', bnb: 'binancecoin', xrp: 'ripple', ada: 'cardano', doge: 'dogecoin', ltc: 'litecoin', dot: 'polkadot' }

export default {
  nombres: ['cripto', 'crypto'],
  reaccion: '📈',
  descripcion: 'precio de una criptomoneda',
  uso: 'cripto btc',
  categoria: 'utilidad',
  espera: 10,
  ejecutar: async (m) => {
    const pedido = (m.args[0] || 'btc').toLowerCase()
    const id = CRIPTOS[pedido] || (Object.values(CRIPTOS).includes(pedido) ? pedido : null)
    if (!id) return m.reply(`Uso: cripto btc\n_Disponibles: ${Object.keys(CRIPTOS).join(' ')}_`)
    const d = (await pedirJson(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd,ars&include_24hr_change=true`).catch(() => null))?.[id]
    if (!d) return m.reply('No pude consultar el precio ahora.')
    const cambio = d.usd_24h_change
    await m.reply(tarjeta(id.toUpperCase(), [
      `💵 USD: ${negrita(`$${Number(d.usd).toLocaleString('es-AR')}`)}`,
      `🇦🇷 ARS: ${plata(d.ars)}`,
      typeof cambio === 'number' ? `${cambio >= 0 ? '📈' : '📉'} 24 h: ${cambio.toFixed(2)}%` : null
    ].filter(Boolean)))
  }
}

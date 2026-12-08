// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

const MAX_NUMEROS = 10

const mcd = (a, b) => (b === 0n ? a : mcd(b, a % b))

export default {
  nombres: ['mcd', 'mcm'],
  reaccion: '🔢',
  ...CAT,
  descripcion: 'máximo común divisor y mínimo común múltiplo',
  uso: 'mcd 12 18 30',
  ejecutar: (m) => {
    const valores = m.args.slice(0, MAX_NUMEROS)
    if (valores.length < 2 || !valores.every((x) => /^\d{1,15}$/.test(x) && Number(x) > 0)) {
      return m.reply(`Uso: mcd 12 18 30\n_Entre 2 y ${MAX_NUMEROS} enteros positivos._`)
    }
    const numeros = valores.map(BigInt)
    const divisor = numeros.reduce(mcd)
    const multiplo = numeros.reduce((a, b) => (a * b) / mcd(a, b))
    return m.reply(`➗ Números: ${valores.join(', ')}\nMCD: ${negrita(divisor.toString())}\nMCM: ${negrita(multiplo.toString())}`)
  }
}

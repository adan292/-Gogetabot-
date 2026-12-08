// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

const MAXIMO = 1e12

const factores = (n) => {
  const lista = []
  let resto = n
  for (let d = 2; d * d <= resto; d += d === 2 ? 1 : 2) {
    while (resto % d === 0) {
      lista.push(d)
      resto /= d
    }
  }
  if (resto > 1) lista.push(resto)
  return lista
}

export default {
  nombres: ['primo', 'factores'],
  reaccion: '🔢',
  ...CAT,
  descripcion: 'dice si un número es primo y lo descompone en factores',
  uso: 'primo 360',
  ejecutar: (m) => {
    const n = Number(String(m.args[0] || '').replace(/[.,_]/g, ''))
    if (!Number.isInteger(n) || n < 2 || n > MAXIMO) return m.reply(`Uso: primo 360\n_Un entero entre 2 y ${MAXIMO.toLocaleString('es-AR')}._`)
    const f = factores(n)
    if (f.length === 1) return m.reply(`🔢 ${negrita(n.toLocaleString('es-AR'))} es ${negrita('primo')} ✅`)
    const agrupados = [...new Set(f)].map((p) => {
      const veces = f.filter((x) => x === p).length
      return veces > 1 ? `${p}^${veces}` : `${p}`
    })
    return m.reply(`🔢 ${negrita(n.toLocaleString('es-AR'))} no es primo ❌\nFactores: ${negrita(agrupados.join(' × '))}`)
  }
}

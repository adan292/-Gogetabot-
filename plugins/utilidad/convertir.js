// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { g } from '../../src/contexto.js'

const MAGNITUDES = {
  longitud: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  peso: { mg: 0.000001, g: 0.001, kg: 1, lb: 0.45359237, oz: 0.028349523 },
  volumen: { ml: 0.001, l: 1, gal: 3.785411784 }
}

const TEMP = {
  c: { a: (x) => x, de: (x) => x },
  f: { a: (x) => (x - 32) * 5 / 9, de: (x) => x * 9 / 5 + 32 },
  k: { a: (x) => x - 273.15, de: (x) => x + 273.15 }
}

const convertir = (valor, de, a) => {
  if (TEMP[de] && TEMP[a]) return TEMP[a].de(TEMP[de].a(valor))
  for (const tabla of Object.values(MAGNITUDES)) {
    if (tabla[de] && tabla[a]) return (valor * tabla[de]) / tabla[a]
  }
  return null
}

export default {
  nombres: ['convertir', 'conv'],
  descripcion: 'convierte unidades',
  uso: 'convertir 10 km mi',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const [valor, de, , a] = m.args
    const n = parseFloat(String(valor).replace(',', '.'))
    const destino = (m.args[2] === 'a' || m.args[2] === 'to' ? a : m.args[2])?.toLowerCase()
    const origen = de?.toLowerCase()
    if (!Number.isFinite(n) || !origen || !destino) return m.reply('Uso: convertir 10 km mi\n_Unidades: mm cm m km in ft yd mi · mg g kg lb oz · ml l gal · c f k_')
    const r = convertir(n, origen, destino)
    return m.reply(r === null ? 'No sé convertir esas unidades.' : `📐 ${n} ${origen} = ${negrita(+r.toFixed(4))} ${destino}`)
  }
}

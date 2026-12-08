// Zyrix Bot © Axelix09
import { azar, normalizar } from '../../src/util.js'
import { negrita } from '../../src/ui.js'

const JUGADAS = { piedra: '🪨', papel: '📄', tijera: '✂️' }

const GANA = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' }

export default {
  nombres: ['pptbot', 'pptvsbot'],
  reaccion: '✌️',
  descripcion: 'piedra, papel o tijera contra el bot (el ppt con apuestas es de juegos)',
  uso: 'pptbot piedra',
  categoria: 'diversion',
  ejecutar: (m) => {
    const entrada = normalizar(m.args[0])
    const alias = { piedra: 'piedra', roca: 'piedra', papel: 'papel', tijera: 'tijera', tijeras: 'tijera' }
    const tuya = alias[entrada]
    if (!tuya) return m.reply('Uso: pptbot piedra | papel | tijera')
    const mia = azar(Object.keys(JUGADAS))
    const res = tuya === mia ? 'Empate 🤝' : GANA[tuya] === mia ? 'Ganaste 🎉' : 'Gané yo 😎'
    return m.reply(`${JUGADAS[tuya]} vs ${JUGADAS[mia]}\n${negrita(res)}`)
  }
}

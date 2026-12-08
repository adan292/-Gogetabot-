// Zyrix Bot © Axelix09
import { entero, identidad } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'

const adivinando = new Set()

export default {
  nombres: ['adivina', 'adivinanumero'],
  reaccion: '🔢',
  descripcion: 'adiviná el número entre 1 y 100 con 7 intentos',
  categoria: 'diversion',
  espera: 15,
  ejecutar: async (m) => {
    const id = identidad(m.sock, m.sender)
    if (adivinando.has(id)) return m.reply('Ya tenés una partida de adivinar el número en curso 🔢')
    adivinando.add(id)
    try {
      const secreto = entero(1, 100)
      await m.reply('🔢 Pensé un número del 1 al 100. Tenés 7 intentos; escribí un número entre 1 y 100.')
      for (let intento = 1; intento <= 7; intento++) {
        const r = await m.ask(undefined, { timeout: 30000 })
        if (!r) return m.reply(`⌛ Se acabó el tiempo. Era ${negrita(secreto)}.`)
        const respuesta = String(r.text || '').trim()
        if (!/^\d{1,3}$/.test(respuesta) || Number(respuesta) < 1 || Number(respuesta) > 100) {
          intento--
          await m.reply('Escribí un número entero del 1 al 100; ese mensaje no cuenta como intento.')
          continue
        }
        const n = Number(respuesta)
        if (n === secreto) {
          const premio = (8 - intento) * 10
          const res = premiar(m.chat, id, 'adivina', premio)
          return m.reply(`🎉 ¡Era ${negrita(secreto)}! Lo lograste en ${intento} intento${intento > 1 ? 's' : ''}.\n+${dinero(res.pagado)}${res.topeado ? '\n🧢 Tope diario alcanzado: seguís sumando puntos al ranking.' : ''}`)
        }
        if (intento < 7) await m.reply(`${n < secreto ? '⬆️ Más alto' : '⬇️ Más bajo'} (${7 - intento} restantes)`)
      }
      await m.reply(`😅 Perdiste. Era ${negrita(secreto)}.`)
    } finally {
      adivinando.delete(id)
    }
  }
}

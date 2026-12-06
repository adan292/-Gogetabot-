// Zyrix Bot © Axelix09
import { sumar, dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { identidad, azar, dormir } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const MAXIMO = 8

const EMOJIS = ['🍉', '🚀', '🦊', '🎷', '🎈', '🐙', '🌵', '🍕', '🎲', '🐝', '🔥', '🌈']

const UNIRSE = '🎮'

const MS_LOBBY = 15000

const MS_RONDA = 6000

const MAX_RONDAS = 10

const PREMIO = 150

export default {
  nombres: ['simon', 'simondice'],
  soloGrupo: true,
  descripcion: 'simón dice con reacciones: reaccioná con el emoji de cada ronda o quedás afuera',
  uso: 'simon',
  categoria: 'juegos',
  espera: 20,
  ejecutar: async (m) => {
    if (!tomar(m, 'Simón dice')) return
    const chat = m.chat
    const jugadores = new Map()
    let escuchando = null

    try {
      const lobby = await m.say(`${cabecera('🎛️', 'Simón dice', `máx. ${MAXIMO}`, `${Math.round(MS_LOBBY / 1000)} s`)}\n${chica(`Reaccioná con ${UNIRSE} a este mensaje para jugar. Sobrevive el último en seguirle el ritmo.`)}`)
      const claveLobby = lobby?.key?.id

      const alReaccion = ({ chat: de, key, emoji, removed, author }) => {
        if (de !== chat || removed || !author || !key?.id) return
        if (key.id !== claveLobby && key.id !== claveRonda) return
        const id = identidad(sock, author)
        if (key.id === claveLobby) {
          if (jugadores.size >= MAXIMO || esperado !== UNIRSE) return
          jugadores.set(id, { jid: author, vivo: true })
          return
        }
        if (esperado !== 'ninguno') reacciones.set(id, emoji)
      }

      let esperado = UNIRSE
      let claveRonda = null
      const reacciones = new Map()

      escuchando = alReaccion
      sock.on('message.reaction', alReaccion)

      await dormir(MS_LOBBY)
      if (jugadores.size < 2) {
        await m.say('😴 No se juntó nadie, se cancela.')
        return
      }

      await m.say(`🎮 ${negrita('Arrancamos!')}  ${chica([...jugadores.values()].map((j) => arroba(j.jid)).join(' '))}`, { mentions: [...jugadores.values()].map((j) => j.jid) })

      for (let ronda = 1; ronda <= MAX_RONDAS; ronda++) {
        const vivos = [...jugadores.entries()].filter(([, j]) => j.vivo)
        if (vivos.length <= 1) break
        const emoji = azar(EMOJIS.filter((e) => e !== esperado))
        esperado = emoji
        reacciones.clear()
        const aviso = await m.say(`${cabecera('🎛️', `Ronda ${ronda}`, `${vivos.length} en juego`, `${MS_RONDA / 1000} s`)}\n${chica('Reaccioná con')} ${negrita(emoji)} ${chica('a este mensaje.')}`)
        claveRonda = aviso?.key?.id
        await dormir(MS_RONDA)
        claveRonda = null
        esperado = 'ninguno'

        const eliminados = vivos.filter(([id]) => reacciones.get(id) !== emoji)
        if (eliminados.length === vivos.length) {
          await m.say(`💀 ${chica('Nadie reaccionó a tiempo... gana la casa 🎩')}`)
          return
        }
        for (const [id, j] of eliminados) {
          j.vivo = false
          await sock.sendText(chat, `💀 ${arroba(j.jid)} ${chica('quedó afuera.')}`, { mentions: [j.jid] })
        }
        const siguen = vivos.filter(([id]) => reacciones.get(id) === emoji)
        if (siguen.length === 1) {
          const [[id, j]] = siguen
          const res = premiar(chat, id, 'simon', PREMIO + ronda * 10, { puntos: 3, victoria: true })
          await sock.sendText(chat, `🏆 ${negrita(`${arroba(j.jid)} sobrevivió ${ronda} ${ronda === 1 ? 'ronda' : 'rondas'}`)}\n> Premio ▸ ▲ ${dinero(res.pagado)}`, { mentions: [j.jid] })
          await anunciarCierre(chat, res)
          return
        }
        await dormir(1200)
      }

      const finalistas = [...jugadores.values()].filter((j) => j.vivo)
      const repartido = Math.floor(PREMIO / finalistas.length)
      for (const j of finalistas) {
        const id = identidad(sock, j.jid)
        sumar(id, repartido)
      }
      await sock.sendText(chat, `🤝 ${negrita('Empate técnico')}\n${finalistas.map((j) => `> ${arroba(j.jid)}  ${chica(`+ ${dinero(repartido)}`)}`).join('\n')}`, { mentions: finalistas.map((j) => j.jid) })
    } finally {
      if (escuchando) sock.off('message.reaction', escuchando)
      soltar(m)
    }
  }
}

// Zyrix Bot © Axelix09
import { sumar, dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { identidad, azar, dormir } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera } from './_juegos.js'
import { crearStore } from '../../src/store.js'
import { rutaDatabase } from '../../src/rutas.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const RECORDS = crearStore(rutaDatabase('juegos-simon.json'))

const MAXIMO = 8

const EMOJIS = ['🍉', '🚀', '🦊', '🎺', '🎈', '🐙', '🌵', '🍕', '🎲', '🐝', '🔥', '🌙']

const UNIRSE = '🎮'

const MS_LOBBY = 15000

const MS_MEMORIA_BASE = 2600

const MS_MEMORIA_EMOJI = 900

const MS_RONDA_BASE = 7000

const MS_RONDA_EMOJI = 1600

const MAX_RONDAS = 15

const PREMIO = 180

const recordDe = (chat) => RECORDS.datos[chat]?.max || 0

export default {
  nombres: ['simon', 'simondice'],
  reaccion: '🧠',
  soloGrupo: true,
  descripcion: 'simón de memoria: memorizá la secuencia de emojis y escribila de memoria (récord por grupo)',
  uso: 'simon',
  categoria: 'juegos',
  espera: 20,
  ejecutar: async (m) => {
    if (!tomar(m, 'Simón dice')) return
    const chat = m.chat
    const jugadores = new Map()
    let escuchando = null
    const record = recordDe(chat)

    try {
      const lobby = await m.say(`${cabecera('🎮', 'Simón de memoria', `máx. ${MAXIMO}`, `${Math.round(MS_LOBBY / 1000)} s`, record ? `🏆 récord: ${record}` : 'sin récord aún')}\n${chica(`Reaccioná con ${UNIRSE} a este mensaje para jugar. Memorizá la secuencia de emojis y escribila de memoria cuando se borre.`)}`)
      const claveLobby = lobby?.key?.id

      const alReaccion = ({ chat: de, key, removed, author }) => {
        if (de !== chat || removed || !author || !key?.id) return
        if (key.id !== claveLobby) return
        const id = identidad(sock, author)
        if (jugadores.size >= MAXIMO || esperado !== UNIRSE) return
        jugadores.set(id, { jid: author, vivo: true })
      }

      const esperado = UNIRSE

      escuchando = alReaccion
      sock.on('message.reaction', alReaccion)

      await dormir(MS_LOBBY)
      if (jugadores.size < 2) {
        await m.say('😴 No se juntó nadie, se cancela.')
        return
      }

      await m.say(`🎮 ${negrita('Arrancamos!')}  ${chica([...jugadores.values()].map((j) => arroba(j.jid)).join(' '))}`, { mentions: [...jugadores.values()].map((j) => j.jid) })

      const secuencia = []
      let ultimoQuePaso = 0

      for (let ronda = 1; ronda <= MAX_RONDAS; ronda++) {
        const vivos = [...jugadores.entries()].filter(([, j]) => j.vivo)
        if (vivos.length <= 1) break

        const emoji = azar(EMOJIS)
        secuencia.push(emoji)

        const memoria = Math.min(MS_MEMORIA_BASE + MS_MEMORIA_EMOJI * ronda, 9000)
        const aviso = await m.say(`${cabecera('🎮', `Ronda ${ronda}`, `${vivos.length} en juego`, `${Math.round(memoria / 1000)} s`)}\n🔒 ${negrita('Memorizá la secuencia')}:\n${secuencia.join(' ')}`)
        await dormir(memoria)
        await sock.sendDelete(chat, aviso).catch(() => {})

        const claveEsperada = secuencia.join('')
        const pasaron = new Set()
        const fin = Date.now() + MS_RONDA_BASE + MS_RONDA_EMOJI * ronda
        while (Date.now() < fin) {
          const r = await sock.waitForMessage((x) => {
            if (x.chat !== chat || x.fromMe || !x.text) return false
            const id = identidad(sock, x.sender)
            const j = jugadores.get(id)
            return j?.vivo && !pasaron.has(id)
          }, Math.max(fin - Date.now(), 50))
          if (!r) break
          const id = identidad(sock, r.sender)
          const intento = r.text.replace(/\s+/gu, '')
          if (intento === claveEsperada) {
            pasaron.add(id)
            continue
          }
          const j = jugadores.get(id)
          j.vivo = false
          await sock.sendText(chat, `💀 ${arroba(j.jid)} ${chica(`se equivocó en la ronda ${ronda}.`)}`, { mentions: [j.jid] })
        }

        const siguen = [...jugadores.values()].filter((j) => j.vivo)
        if (!siguen.length) {
          await m.say(`💀 ${chica(`Nadie completó la secuencia de ${ronda}.`)} Gana la casa 🎩`)
          ultimoQuePaso = ronda - 1
          break
        }
        ultimoQuePaso = ronda
        if (siguen.length === 1) {
          const j = siguen[0]
          const id = identidad(sock, j.jid)
          const res = premiar(chat, id, 'simon', PREMIO + ronda * 12, { puntos: 3, victoria: true })
          const lineas = [`🏆 ${negrita(`${arroba(j.jid)} recordó ${ronda} ${ronda === 1 ? 'emoji' : 'emojis'}`)}\n> Premio ▸ ▲ ${dinero(res.pagado)}`]
          if (ronda > recordDe(chat)) {
            RECORDS.datos[chat] = { max: ronda, por: j.jid, cuando: Date.now() }
            RECORDS.marcar()
            lineas.push(`🥇 ${negrita('Nuevo récord del grupo!')}`)
          } else {
            lineas.push(`> ${chica(`récord del grupo ▸ ${recordDe(chat)}`)}`)
          }
          await sock.sendText(chat, lineas.join('\n'), { mentions: [j.jid] })
          await anunciarCierre(chat, res)
          return
        }
        await dormir(1200)
      }

      const finalistas = [...jugadores.values()].filter((j) => j.vivo)
      if (finalistas.length) {
        const repartido = Math.floor(PREMIO / finalistas.length)
        for (const j of finalistas) sumar(identidad(sock, j.jid), repartido)
        await sock.sendText(chat, `🤝 ${negrita('Empate técnico')}\n${finalistas.map((j) => `> ${arroba(j.jid)}  ${chica(`+ ${dinero(repartido)}`)}`).join('\n')}`, { mentions: finalistas.map((j) => j.jid) })
        const tope = Math.max(ultimoQuePaso, 0)
        if (tope > recordDe(chat)) {
          RECORDS.datos[chat] = { max: tope, por: finalistas[0].jid, cuando: Date.now() }
          RECORDS.marcar()
          await m.say(`🥇 ${negrita(`Nuevo récord del grupo: ${tope}!`)}`)
        }
      }
    } finally {
      if (escuchando) sock.off('message.reaction', escuchando)
      soltar(m)
    }
  }
}

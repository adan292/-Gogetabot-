// Zyrix Bot © Axelix09
import { sumar, saldo, dinero, consumirItem } from '../../src/economia.js'
import { objetivo, mismo, identidad, entero, cantidad, esBot, normalizar } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { desafio, pedirRevancha } from './_juegos.js'
import { premiar } from '../../src/juegos.js'
import { anunciarCierre } from './_motor.js'

const activos = new Set()

const VIDA = 100
const BONO_ESPADA = 12
const CURA = 30
const GOLPE_MIN = 15
const GOLPE_MAX = 35
const MS_TURNO = 20000
const REVANCHAS = 4

const barra = (hp) => {
  const llenos = hp > 0 ? Math.max(Math.round(hp / 10), 1) : 0
  return '▰'.repeat(llenos) + '▱'.repeat(10 - llenos)
}

export default {
  nombres: ['duelo', 'duel'],
  reaccion: '⚔️',
  soloGrupo: true,
  descripcion: 'duelo por turnos apostando monedas (con espada y poción de la tienda, con revancha)',
  uso: 'duelo @user 100',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const rival = objetivo(m)
    if (!rival) return m.reply('Uso: duelo @user 100')
    if (mismo(sock, rival, m.sender)) return m.reply('Duelearte con vos mismo no tiene gracia 🤨')
    if (esBot(sock, rival)) return m.reply('Conmigo no 😅')
    if (!m.mentions?.length && !m.quoted && m.args.length < 2) return m.reply('Uso: duelo @user 100')
    const yo = identidad(sock, m.sender)
    const el = identidad(sock, rival)
    const argsMonto = !m.mentions?.length && !m.quoted ? m.args.slice(1) : m.args
    const bruto = argsMonto.find((a) => !a.startsWith('@'))
    const n = cantidad(bruto, saldo(yo))
    if (n < 10) return m.reply('Uso: duelo @user 100\n_La apuesta mínima es 10._')
    if (n > saldo(yo)) return m.reply(`No te alcanza. Tenés ${dinero(saldo(yo))}.`)
    if (n > saldo(el)) return m.reply('Tu rival no tiene tantas monedas 😅')
    if (activos.has(m.chat)) return m.reply('Ya hay un duelo en curso en este chat.')

    activos.add(m.chat)
    try {
      await m.say(desafio('⚔️', 'Duelo', [['🥊', m.sender], ['🥊', rival]], [`En juego ▸ ${dinero(n)} cada uno`, `Vida ▸ ${VIDA} · golpe de ${GOLPE_MIN} a ${GOLPE_MAX}`, `⚔️ espada +${BONO_ESPADA} · 🧪 poción +${CURA}`]), { mentions: [m.sender, rival] })
      const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
      if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Duelo cancelado.')

      const pelea = (bonusA, bonusB) => ({ a: { jid: m.sender, id: yo, hp: VIDA, bonus: bonusA }, b: { jid: rival, id: el, hp: VIDA, bonus: bonusB } })
      let f = pelea(consumirItem(yo, 'espada') ? BONO_ESPADA : 0, consumirItem(el, 'espada') ? BONO_ESPADA : 0)
      if (f.a.bonus || f.b.bonus) {
        const quien = [f.a.bonus ? `${arroba(f.a.jid)} ⚔️ +${BONO_ESPADA}` : null, f.b.bonus ? `${arroba(f.b.jid)} ⚔️ +${BONO_ESPADA}` : null].filter(Boolean).join('  ·  ')
        await sock.sendText(m.chat, `⚔️ ${chica('Espadas en juego')} ▸ ${quien}`, { mentions: [m.sender, rival] })
      }

      for (let vuelta = 0; vuelta <= REVANCHAS; vuelta++) {
        while (f.a.hp > 0 && f.b.hp > 0) {
          for (const [atacante, defensor] of [[f.a, f.b], [f.b, f.a]]) {
            await sock.sendText(m.chat, [
              `⚔️ ${negrita('Turno')} ${arroba(atacante.jid)}`,
              `> ${barra(atacante.hp)} ${negrita(String(atacante.hp))} HP  ${chica('vos')}`,
              `> ${barra(defensor.hp)} ${negrita(String(defensor.hp))} HP  ${chica('rival')}`,
              chica('respondé atacar o pocion (20 s)')
            ].join('\n'), { mentions: [atacante.jid] })
            const r = await sock.waitForMessage((x) => x.chat === m.chat && !x.fromMe && mismo(sock, x.sender, atacante.jid) && /^(atacar|a|pocion|p)$/i.test((x.text || '').trim()), MS_TURNO)
            const pide = r ? normalizar(r.text).trim().startsWith('p') : false
            if (pide && consumirItem(atacante.id, 'pocion')) {
              atacante.hp = Math.min(VIDA, atacante.hp + CURA)
              await sock.sendText(m.chat, `🧪 ${arroba(atacante.jid)} ${chica('tomó una poción')}\n> ${barra(atacante.hp)} ${negrita(String(atacante.hp))} HP`, { mentions: [atacante.jid] })
            } else {
              const golpe = entero(GOLPE_MIN, GOLPE_MAX) + atacante.bonus
              defensor.hp = Math.max(0, defensor.hp - golpe)
              await sock.sendText(m.chat, `💥 ${arroba(atacante.jid)} ${chica('golpea con')} ${negrita(String(golpe))}${atacante.bonus ? chica(' (espada incluida)') : ''}\n> ${barra(defensor.hp)} ${negrita(String(defensor.hp))} HP`, { mentions: [atacante.jid] })
            }
            if (defensor.hp <= 0) break
          }
        }

        const gana = f.a.hp > 0 ? f.a : f.b
        const pierde = gana === f.a ? f.b : f.a
        const bolsa = Math.min(n, saldo(pierde.id))
        sumar(pierde.id, -bolsa)
        sumar(gana.id, bolsa)
        await sock.sendText(m.chat, [
          `🏆 ${negrita(`Ganó ${arroba(gana.jid)}`)}  ${chica(`con ${gana.hp} HP restante`)}  ▲ ${dinero(bolsa)}`,
          `💀 ${arroba(pierde.jid)} ${chica('quedó a cero')}`
        ].join('\n'), { mentions: [gana.jid, pierde.jid] })
        await anunciarCierre(m.chat, premiar(m.chat, gana.id, 'duelo', 0, { puntos: 2, victoria: true }))
        if (vuelta === REVANCHAS || !(await pedirRevancha(m.chat, [m.sender, rival]))) break
        f = pelea(f.a.bonus, f.b.bonus)
        await m.say('🔁 Revancha! Vida para los dos.')
      }
    } finally {
      activos.delete(m.chat)
    }
  }
}

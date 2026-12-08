// Zyrix Bot © Axelix09
import { sumar, cobrar, saldo, dinero } from '../../src/economia.js'
import { identidad, entero, mezclar, dormir, cantidad } from '../../src/util.js'

const COSTO_CHALECO = 200
import { arroba, negrita, cursiva, chica } from '../../src/ui.js'
import { sock, cfg } from '../../src/contexto.js'
import { cabecera } from './_juegos.js'

const MAX_JUGADORES = 6

const CAMARAS = 6

const activos = new Set()

const tambor = (tiro, bang) => {
  const gastadas = bang ? tiro - 1 : tiro
  return `${'🔘'.repeat(gastadas)}${bang ? '💥' : ''}${'⚪'.repeat(CAMARAS - gastadas - (bang ? 1 : 0))}`
}

export default {
  nombres: ['ruletarusa', 'rr'],
  reaccion: '🔫',
  soloGrupo: true,
  descripcion: 'ruleta rusa de grupo: el pozo es para los que sobreviven',
  uso: 'ruletarusa 50',
  categoria: 'juegos',
  espera: 15,
  ejecutar: async (m) => {
    if (activos.has(m.chat)) return m.reply('Ya hay una ruleta rusa en marcha 🔫')
    const entrada = m.args[0] ? cantidad(m.args[0], 0) : 50
    const yo = identidad(sock, m.sender)
    if (entrada < 10 || entrada > 1000) return m.reply('Uso: ruletarusa 50\n_La entrada va de 10 a 1000 monedas._')
    if (saldo(yo) < entrada) return m.reply(`No te alcanza. Tenés ${dinero(saldo(yo))}.`)

    activos.add(m.chat)
    const jugadores = new Map()
    const chalecos = new Set()
    let liquidado = false
    try {
      if (!cobrar(yo, entrada)) return m.reply(`No te alcanza. Tenés ${dinero(saldo(yo))}.`)
      jugadores.set(yo, m.sender)
      await m.say(`${cabecera('🔫', 'Ruleta rusa', `entrada ${dinero(entrada)}`, `${CAMARAS} cámaras`)}\n> Escribí *yo* para sumarte (máx. ${MAX_JUGADORES} · ${Math.round((cfg.lobbyMs ?? 20000) / 1000)} s)\n> Una sola bala: quien la recibe paga, los demás se reparten el pozo.\n> Escribí *chaleco* para comprar uno (${dinero(COSTO_CHALECO)}): absorbe la bala.\n\n🪑 Mesa ▸ ${arroba(m.sender)}`, { mentions: [m.sender] })

      const limite = Date.now() + (cfg.lobbyMs ?? 20000)
      while (jugadores.size < MAX_JUGADORES) {
        const falta = limite - Date.now()
        if (falta <= 0) break
        const r = await sock.waitForMessage((x) => x.chat === m.chat && !x.fromMe && /^(yo|chaleco)$/i.test((x.text || '').trim()), falta)
        if (!r) break
        const id = identidad(sock, r.sender)
        if (/^chaleco$/i.test((r.text || '').trim())) {
          if (!jugadores.has(id) || chalecos.has(id)) continue
          if (!cobrar(id, COSTO_CHALECO)) {
            await m.say(`${arroba(r.sender)} no tiene ${dinero(COSTO_CHALECO)} para el chaleco.`, { mentions: [r.sender] })
            continue
          }
          chalecos.add(id)
          await m.say(`🦺 ${arroba(r.sender)} compró un chaleco antibalas.`, { mentions: [r.sender] })
          continue
        }
        if (jugadores.has(id)) continue
        if (!cobrar(id, entrada)) {
          await m.say(`${arroba(r.sender)} no tiene ${dinero(entrada)} para entrar.`, { mentions: [r.sender] })
          continue
        }
        jugadores.set(id, r.sender)
        await m.say(`🪑 ${arroba(r.sender)} se sentó a la mesa  (${jugadores.size}/${MAX_JUGADORES})`, { mentions: [r.sender] })
      }

      if (jugadores.size < 2) return m.say('😴 No se juntó nadie, se cancela.')
      const orden = mezclar([...jugadores])
      const pozo = entrada * orden.length
      const bala = entero(1, 6)
      const pausa = cfg.pausaJuegos ?? 1500
      await m.say(`${cabecera('🔫', 'Ruleta rusa', `pozo ${dinero(pozo)}`)}\n${cursiva(`Orden de tiro: ${orden.map(([, jid]) => arroba(jid)).join(' → ')}`)}`, { mentions: orden.map(([, jid]) => jid) })

      let perdedor
      for (let tiro = 1; tiro <= CAMARAS; tiro++) {
        const [id, jid] = orden[(tiro - 1) % orden.length]
        await dormir(pausa)
        if (tiro === bala) {
          if (chalecos.has(id)) {
            chalecos.delete(id)
            await m.say(`${tambor(tiro, true)}\n💥 ${arroba(jid)} aprieta el gatillo... ${negrita('¡BANG!')} 🦺 ${chica('el chaleco lo salvó!')}`, { mentions: [jid] })
            continue
          }
          perdedor = { id, jid }
          await m.say(`${tambor(tiro, true)}\n💥 ${arroba(jid)} aprieta el gatillo... ${negrita('¡BANG!')} 💀`, { mentions: [jid] })
          break
        }
        await m.say(`${tambor(tiro, false)}\n🔫 ${arroba(jid)} aprieta el gatillo... ${negrita('click')} 😮‍💨`, { mentions: [jid] })
      }

      const vivos = orden.filter(([id]) => id !== perdedor.id)
      const parte = Math.floor(pozo / vivos.length)
      liquidado = true
      for (const [id] of vivos) sumar(id, parte)
      await m.say(`🏆 ${negrita('Sobrevivieron')} ▸ ${vivos.map(([, jid]) => arroba(jid)).join(', ')}\n> Cada uno cobra ▸ ▲ ${dinero(parte)}\n💸 ${arroba(perdedor.jid)} perdió ▼ ${dinero(entrada)}`, { mentions: [...vivos.map(([, jid]) => jid), perdedor.jid] })
    } finally {
      if (!liquidado) for (const id of jugadores.keys()) sumar(id, entrada)
      activos.delete(m.chat)
    }
  }
}
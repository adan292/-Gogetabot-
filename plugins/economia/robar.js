// Zyrix Bot © Axelix09
import { dinero, saldo, sumar, espera, enfriamientoDe, encarcelar, carcelResto, motivoCarcel } from '../../src/economia.js'
import { arroba } from '../../src/ui.js'
import { entero, identidad, objetivo, mismo } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { CAT, HORA, yo, titulo, ticket, enfriamiento, presidio } from './_economia.js'

const CARCEL_MS = 15 * 60000

export default {
  nombres: ['robar', 'rob'],
  reaccion: '🥷',
  ...CAT,
  descripcion: 'intentá robar monedas (riesgoso: si te agarran, cárcel y multa)',
  uso: 'robar @user',
  ejecutar: (m) => {
    const id = yo(m)
    const encierro = carcelResto(id)
    if (encierro) return m.reply(presidio('🕵️', 'ROBO', encierro, motivoCarcel(id)))
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: robar @user (o respondé a su mensaje)')
    if (mismo(sock, quien, m.sender)) return m.reply('Robarte a vos mismo no tiene gracia 🙃')
    const victima = identidad(sock, quien)
    if (saldo(victima) < 100) return m.reply('Esa persona no tiene casi nada que robar 😅')
    const descanso = enfriamientoDe(id, HORA / 2)
    const faltan = espera(id, 'robo', descanso)
    if (faltan) return m.reply(enfriamiento('🕵️', 'ROBO', faltan, descanso, 'La policía te está mirando.'))
    if (Math.random() < 0.4) {
      const botin = Math.min(Math.floor(saldo(victima) * entero(10, 30) / 100), 500)
      sumar(victima, -botin)
      sumar(id, botin)
      return m.say(ticket(titulo('🥷', 'ROBO', 'éxito'), [`Víctima ▸ ${arroba(quien)}`, `Botín ▸ ▲ ${dinero(botin)}`, `Tu saldo ▸ ${dinero(saldo(id))}`]), { mentions: [quien] })
    }
    const efectivo = saldo(id)
    const multa = efectivo ? Math.min(1000, Math.max(50, Math.floor(efectivo * 0.15))) : 0
    if (multa) sumar(id, -multa)
    encarcelar(id, CARCEL_MS, 'robo fallido')
    const lineas = [`Víctima ▸ ${arroba(quien)}`]
    if (multa) lineas.push(`Multa ▸ ▼ ${dinero(multa)}`)
    lineas.push(`Cárcel ▸ 15 minutos`, `Tu saldo ▸ ${dinero(saldo(id))}`)
    return m.say(ticket(titulo('🚔', 'ROBO', 'atrapado'), lineas), { mentions: [quien] })
  }
}

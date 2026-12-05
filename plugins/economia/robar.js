// Zyrix Bot © Axelix09
import { dinero, saldo, sumar, espera } from '../../src/economia.js'
import { arroba } from '../../src/ui.js'
import { entero, identidad, objetivo, mismo } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { CAT, HORA, yo, titulo, ticket, enfriamiento } from './_economia.js'

export default {
  nombres: ['robar', 'rob'],
  ...CAT,
  descripcion: 'intentá robar monedas (riesgoso)',
  uso: 'robar @user',
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: robar @user (o respondé a su mensaje)')
    if (mismo(sock, quien, m.sender)) return m.reply('Robarte a vos mismo no tiene gracia 🙃')
    const id = yo(m)
    const victima = identidad(sock, quien)
    if (saldo(victima) < 100) return m.reply('Esa persona no tiene casi nada que robar 😅')
    const faltan = espera(id, 'robo', HORA / 2)
    if (faltan) return m.reply(enfriamiento('🕵️', 'ROBO', faltan, HORA / 2, 'La policía te está mirando.'))
    if (Math.random() < 0.4) {
      const botin = Math.min(Math.floor(saldo(victima) * entero(10, 30) / 100), 500)
      sumar(victima, -botin)
      sumar(id, botin)
      return m.say(ticket(titulo('🦹', 'ROBO', 'éxito'), [`Víctima ▸ ${arroba(quien)}`, `Botín ▸ ▲ ${dinero(botin)}`, `Tu saldo ▸ ${dinero(saldo(id))}`]), { mentions: [quien] })
    }
    const multa = Math.min(100, saldo(id))
    sumar(id, -multa)
    return m.reply(ticket(titulo('🚔', 'ROBO', 'atrapado'), [`Multa ▸ ▼ ${dinero(multa)}`, `Tu saldo ▸ ${dinero(saldo(id))}`]))
  }
}

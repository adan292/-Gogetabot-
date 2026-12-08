// Zyrix Bot © Axelix09
import { ficha, marcar, dinero, COSTO_BANCO_HORA } from '../../src/economia.js'
import { negrita, chica } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { CAT, yo } from './_economia.js'

export default {
  nombres: ['bancoauto', 'autorenovar'],
  reaccion: '🏦',
  ...CAT,
  descripcion: 'activa o desactiva la renovación automática del banco',
  uso: 'bancoauto on|off',
  ejecutar: (m) => {
    const id = yo(m)
    const f = ficha(id)
    const v = normalizar(m.args[0] || '').trim()
    if (!['on', 'off', 'auto', 'manual'].includes(v)) {
      const actual = f.bancoAuto ? 'automática 🔄' : 'manual ✋'
      return m.reply(`${chica(`Renovación del banco: ${actual} (${dinero(COSTO_BANCO_HORA)}/h)`)}\n${chica('Uso:')} ${m.prefix}bancoauto on | off`)
    }
    const activar = v === 'on' || v === 'auto'
    f.bancoAuto = activar
    f.bancoChat = m.chat
    marcar()
    return m.reply(
      activar
        ? `🔄 ${negrita(chica('Renovación automática activada'))}\n${chica(`Al terminar tu tiempo en el banco, se renovará 1h por ${dinero(COSTO_BANCO_HORA)} mientras tengas saldo.`)}`
        : `✋ ${negrita(chica('Renovación manual activada'))}\n${chica('Cuando se termine tu tiempo en el banco, tus monedas volverán a tu mano hasta que deposites o renueves.')}`
    )
  }
}
// Zyrix Bot © Axelix09
import { saldo, banco, bancoHasta, mover, cobrar, extenderBanco, ficha, dinero, COSTO_BANCO_HORA } from '../../src/economia.js'
import { cantidad } from '../../src/util.js'
import { cursiva, duracion, chica } from '../../src/ui.js'
import { CAT, yo, libro, titulo, num } from './_economia.js'

const MAX_HORAS = 168

export default {
  nombres: ['depositar', 'dep'],
  reaccion: '🏦',
  ...CAT,
  descripcion: 'guarda monedas en el banco pagando por hora de protección',
  uso: 'depositar 100|todo [horas]',
  ejecutar: (m) => {
    const id = yo(m)
    const tengo = saldo(id)
    const hastaActual = bancoHasta(id)
    const activo = hastaActual > Date.now() && banco(id) > 0

    let horas = 0
    if (m.args[1] !== undefined) {
      const h = Number(m.args[1])
      if (!Number.isInteger(h) || h < 1 || h > MAX_HORAS) {
        return m.reply(chica(`Las horas deben ser un entero entre 1 y ${MAX_HORAS} (7 días).`))
      }
      horas = h
    } else if (!activo) {
      horas = 1
    }

    const costo = horas * COSTO_BANCO_HORA
    const argMonto = String(m.args[0] || '').toLowerCase()
    const disponibleParaDepositar = argMonto === 'todo' ? Math.max(0, tengo - costo) : tengo
    const n = cantidad(m.args[0], disponibleParaDepositar)

    if (!n) {
      if (argMonto === 'todo' && costo > 0 && tengo <= costo) {
        return m.reply(`${chica(`Necesitás más de ${dinero(costo)} para pagar ${horas}h de banco y depositar algo. Tenés`)} ${dinero(tengo)}.`)
      }
      return m.reply(`Uso: depositar 100 [horas]\n_${chica(`Costo: ${dinero(COSTO_BANCO_HORA)} por hora. Podés usar "todo" o "mitad".`)}_`)
    }

    if (n + costo > tengo) {
      return m.reply(`${chica(`No te alcanza (necesitás ${dinero(n + costo)}: ${dinero(n)} + ${dinero(costo)} por ${horas}h). Tenés`)} ${dinero(tengo)}.`)
    }

    const manoAntes = tengo
    const bancoAntes = banco(id)
    if (costo > 0 && !cobrar(id, costo)) return m.reply(`${chica('No te alcanza. Tenés')} ${dinero(saldo(id))}.`)
    if (!mover(id, n)) return m.reply(`${chica('No te alcanza. Tenés')} ${dinero(saldo(id))}.`)

    const hasta = horas > 0 ? extenderBanco(id, horas, m.chat) : (ficha(id).bancoChat = m.chat, hastaActual)
    const restante = Math.max(0, hasta - Date.now())
    const f = ficha(id)
    const modo = f.bancoAuto ? 'automática 🔄' : 'manual ✋'
    const p = m.prefix || '%'
    const avisoModo = f.bancoAuto === undefined
      ? `\n_${chica(`Cuando venza el tiempo, ¿querés renovación automática (${dinero(COSTO_BANCO_HORA)}/h) o manual? Elegí con`)} ${p}bancoauto on ${chica('o')} ${p}bancoauto off_`
      : `\n_${chica(`Renovación ${modo} · cambiá con`)} ${p}bancoauto ${f.bancoAuto ? 'off' : 'on'}_`

    const detalle = costo > 0 ? `+${num(n)} · costo ${num(costo)} (${horas}h)` : `+${num(n)} al banco`
    const filas = [
      ['EN MANO', `${num(manoAntes)} > ${num(saldo(id))}`],
      ['EN BANCO', `${num(bancoAntes)} > ${num(banco(id))}`],
      ['PROTEGIDO', duracion(restante)]
    ]

    return m.reply(`${libro(titulo('🏦', 'DEPÓSITO', detalle), filas)}\n${cursiva(chica('Lo que está en el banco no se puede robar mientras dure el tiempo.'))}${avisoModo}`)
  }
}
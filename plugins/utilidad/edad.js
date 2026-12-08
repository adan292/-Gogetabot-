// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'
import { CAT } from './_codigos.js'

const ANIOS = (n) => `${n} año${n === 1 ? '' : 's'}`

const diasDelMes = (anio, mes) => new Date(anio, mes + 1, 0).getDate()

export const calcularEdad = (nacimiento, hoy = new Date()) => {
  let total = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + hoy.getMonth() - nacimiento.getMonth()
  if (hoy.getDate() < nacimiento.getDate()) total--
  const mesAncla = nacimiento.getMonth() + total
  const anioAncla = nacimiento.getFullYear() + Math.floor(mesAncla / 12)
  const mesNormal = ((mesAncla % 12) + 12) % 12
  const ancla = new Date(anioAncla, mesNormal, Math.min(nacimiento.getDate(), diasDelMes(anioAncla, mesNormal)))
  const hoyInicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const dias = Math.round((hoyInicio - ancla) / 86400000)
  let proximo = new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate())
  if (proximo < hoyInicio) proximo = new Date(hoy.getFullYear() + 1, nacimiento.getMonth(), nacimiento.getDate())
  const faltan = Math.round((proximo - hoyInicio) / 86400000)
  return { años: Math.floor(total / 12), meses: total % 12, dias, faltan }
}

export default {
  nombres: ['edad'],
  reaccion: '🎂',
  ...CAT,
  descripcion: 'calcula una edad y cuánto falta para el cumple',
  uso: 'edad 15/03/1995',
  ejecutar: (m) => {
    const f = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/.exec(m.args[0] || '')
    if (!f) return m.reply('Uso: edad 15/03/1995')
    const [dia, mes, año] = [Number(f[1]), Number(f[2]), Number(f[3])]
    const nacimiento = new Date(año, mes - 1, dia)
    const hoy = new Date()
    if (nacimiento.getMonth() !== mes - 1 || nacimiento.getDate() !== dia || nacimiento > hoy || año < 1900) return m.reply('Esa fecha no es válida 🤔')
    const e = calcularEdad(nacimiento, hoy)
    return m.reply(tarjeta('Edad', [
      `🎂 ${ANIOS(e.años)}, ${e.meses} mes${e.meses === 1 ? '' : 'es'} y ${e.dias} día${e.dias === 1 ? '' : 's'}`,
      e.faltan === 0 ? '🎉 ¡Hoy es tu cumpleaños!' : `📅 Tu próximo cumple es en ${e.faltan} día${e.faltan === 1 ? '' : 's'}`
    ]))
  }
}

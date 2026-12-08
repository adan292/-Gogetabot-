// Zyrix Bot © Axelix09
import { recortar, duracion } from '../../src/ui.js'
import { tiempo } from '../../src/util.js'
import { almacen, rec, programar, propios } from './_herramientas.js'

const MAX_RECORDATORIO = 7 * 86400000

const MAX_PENDIENTES = 10

export default {
  nombres: ['recordar', 'recordatorio'],
  reaccion: '⏰',
  descripcion: 'te recuerda algo (hasta 7 días, sobrevive reinicios)',
  uso: 'recordar 10m texto',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const [cuando, ...resto] = m.args
    const ms = tiempo(cuando)
    const texto = resto.join(' ')
    if (!ms || !texto) return m.reply('Uso: recordar 10m sacar la comida\n_Unidades: s, m, h, d (hasta 7 días)._')
    if (ms > MAX_RECORDATORIO) return m.reply('Máximo 7 días.')
    if (propios(m).length >= MAX_PENDIENTES) return m.reply(`Ya tenés ${MAX_PENDIENTES} recordatorios pendientes. Borrá alguno con quitarrecordatorio.`)
    rec.sig = (rec.sig || 0) + 1
    const r = { id: rec.sig, chat: m.chat, de: m.sender, texto: recortar(texto, 300), en: Date.now() + ms }
    rec.lista.push(r)
    almacen.marcar()
    programar(r)
    return m.reply(`Listo, te aviso en ${duracion(ms)} ⏰\n_Si el bot se reinicia, el recordatorio sigue._`)
  }
}

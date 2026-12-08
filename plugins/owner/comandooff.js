// Zyrix Bot © Axelix09
import { ajustes, marcar } from '../../src/global.js'
import { negrita } from '../../src/ui.js'
import { OWNER, entradaDe } from './_sistema.js'

export default {
  nombres: ['comandooff'],
  reaccion: '⛔',
  ...OWNER,
  descripcion: 'apaga un comando para todos',
  uso: 'comandooff trivia',
  ejecutar: (m) => {
    const entrada = entradaDe(m.args[0])
    if (!entrada) return m.reply('Uso: comandooff trivia')
    if (entrada.owner) return m.reply('Los comandos del dueño no se pueden apagar 😅')
    if (ajustes.off.includes(entrada.id)) return m.reply('Ya estaba apagado.')
    ajustes.off = [...ajustes.off, entrada.id]
    marcar()
    return m.reply(`🚫 Apagué ${negrita(entrada.id)} para todos menos vos.`)
  }
}

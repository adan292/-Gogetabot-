// Zyrix Bot © Axelix09
import { crearStore } from '../../src/store.js'
import { rutaDatabase } from '../../src/rutas.js'
import { arroba } from '../../src/ui.js'
import { mismo } from '../../src/util.js'
import { bot, sock } from '../../src/contexto.js'

export const noop = () => {}

export const almacen = crearStore(rutaDatabase('recordatorios.json'))

export const rec = almacen.datos
rec.lista ||= []

export const temporizadores = new Map()

export const disparar = async (r, tarde) => {
  temporizadores.delete(r.id)
  rec.lista = rec.lista.filter((x) => x.id !== r.id)
  almacen.marcar()
  await sock.sendText(r.chat, `⏰ ${arroba(r.de)} recordatorio: ${r.texto}${tarde ? '\n_Te llegó tarde porque estuve apagado._' : ''}`, { mentions: [r.de] }).catch(noop)
}

export const programar = (r, alArrancar = false) => {
  const falta = r.en - Date.now()
  const tarde = alArrancar && falta < -60000
  const espera = Math.min(Math.max(falta, alArrancar ? (bot.config.retrasoArranqueMs ?? 5000) : 0), 2 ** 31 - 1)
  const t = setTimeout(() => disparar(r, tarde), espera)
  t.unref?.()
  temporizadores.set(r.id, t)
}

export const propios = (m) => rec.lista.filter((r) => mismo(sock, r.de, m.sender)).sort((a, b) => a.en - b.en)

export const texto = (nombre, alias, descripcion, fn, emoji = '✏️') => ({
  nombres: [nombre, ...alias],
  reaccion: emoji,
  descripcion,
  uso: `${nombre} texto`,
  categoria: 'utilidad',
  ejecutar: (m) => {
    const t = m.argText || m.getQuoted?.()?.text
    if (!t) return m.reply(`Uso: ${nombre} texto (o respondé a un mensaje)`)
    return m.reply(fn(t))
  }
})

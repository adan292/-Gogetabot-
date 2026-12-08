// Zyrix Bot © Axelix09
import { almacen, rec, temporizadores, propios } from './_herramientas.js'

export default {
  nombres: ['quitarrecordatorio', 'norecordar'],
  reaccion: '🗑️',
  descripcion: 'borra uno de tus recordatorios',
  uso: 'quitarrecordatorio 1',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const r = propios(m)[parseInt(m.args[0]) - 1]
    if (!r) return m.reply('Uso: quitarrecordatorio 1\n_El número sale de la lista de recordatorios._')
    clearTimeout(temporizadores.get(r.id))
    temporizadores.delete(r.id)
    rec.lista = rec.lista.filter((x) => x.id !== r.id)
    almacen.marcar()
    return m.reply('🗑️ Recordatorio borrado.')
  }
}

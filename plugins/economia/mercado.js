// Zyrix Bot © Axelix09
import { actividad } from '../../src/actividad.js'
import { iniciarMercado, eventoMercado, ultimoFinMercado } from '../../src/mercado.js'
import { sock } from '../../src/contexto.js'
import { chica, negrita, cursiva, duracion, fuenteTitulo } from '../../src/ui.js'
import { CAT, titulo } from './_economia.js'

const noop = () => {}
const RECIENTE = 1800000
const CHEQUEO = 300000
const PROBABILIDAD = 0.03
const PAUSA = 3600000

const anuncio = (ev) =>
  [
    titulo(ev.icono, 'MERCADO', `${ev.multiplicador}x apuestas`),
    `${negrita(fuenteTitulo(ev.nombre))}`,
    cursiva(chica(ev.frase)),
    `${chica('Duración')} ▸ ${negrita(duracion(ev.hasta - Date.now()))}`,
    chica('Consultá el estado con mercado 📈')
  ].join('\n')

let barrido

export default {
  nombres: ['mercado', 'market'],
  reaccion: '📈',
  ...CAT,
  descripcion: 'estado del mercado de apuestas',
  preparar: () => {
    if (!sock.zyrixPrincipal) return
    barrido = setInterval(async () => {
      if (eventoMercado()) return
      const ahora = Date.now()
      if (ahora - ultimoFinMercado() < PAUSA) return
      if (Math.random() >= PROBABILIDAD) return
      const ev = iniciarMercado()
      const chats = Object.entries(actividad.datos)
        .filter(([chat, d]) => {
          const activos = Object.values(d.u || {}).filter((fila) => ahora - fila[1] < RECIENTE).length
          return activos >= (chat.endsWith('@g.us') ? 2 : 1)
        })
        .map(([chat]) => chat)
      for (const chat of chats) await sock.sendText(chat, anuncio(ev)).catch(noop)
    }, CHEQUEO)
    barrido.unref?.()
  },
  limpiar: () => clearInterval(barrido),
  ejecutar: (m) => {
    const ev = eventoMercado()
    if (!ev) return m.reply(`${titulo('📈', 'MERCADO', 'tranquilo')}\n${chica('No hay eventos activos. Las apuestas pagan normal.')}\n${chica('Los eventos aparecen solos de vez en cuando 💥🎉')}`)
    return m.reply(`${titulo(ev.icono, 'MERCADO', `${ev.multiplicador}x apuestas`)}\n${negrita(fuenteTitulo(ev.nombre))}\n${cursiva(chica(ev.frase))}\n${chica('Termina en')} ▸ ${negrita(duracion(ev.hasta - Date.now()))}`)
  }
}

// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'

const BOLA = [
  'Sí, seguro', 'Sin dudas', 'Todo indica que sí', 'Preguntá más tarde', 'No lo creo', 'Ni en pedo', 'Mis fuentes dicen que no', 'Probablemente',
  'Es cierto', 'Podés contar con eso', 'Las señales dicen que sí', 'Ahora no puedo decirte', 'Concentrate y preguntá de nuevo',
  'No cuentes con eso', 'Muy dudoso', 'Yo que vos no apostaría', 'Obvio que sí', 'Ni lo sueñes'
]

export default {
  nombres: ['bola', '8ball'],
  reaccion: '🔮',
  descripcion: 'bola mágica',
  uso: 'bola ¿pregunta?',
  categoria: 'diversion',
  ejecutar: (m) => {
    if (!m.argText) return m.reply('Hacé una pregunta: bola ¿voy a aprobar?')
    return m.reply(`🔮 ${azar(BOLA)}`)
  }
}

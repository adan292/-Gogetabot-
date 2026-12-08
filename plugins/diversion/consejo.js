// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'

const CONSEJOS = [
  'Tomá agua antes de pensar que tenés hambre.',
  'Si algo te lleva menos de dos minutos, hacelo ahora.',
  'Dormir bien rinde más que estudiar de más.',
  'Guardá una parte de lo que ganás antes de gastarlo.',
  'Pedir ayuda a tiempo ahorra muchos problemas.',
  'Respirá hondo tres veces antes de contestar un mensaje enojado.',
  'Anotá las cosas: la memoria falla, el papel no.',
  'Hacé una copia de lo importante antes de que se rompa algo.',
  'Salí a caminar aunque sea diez minutos: despeja la cabeza.',
  'Aprendé algo nuevo cada semana, aunque sea chico.',
  'No hagas cuentas con el celular cuando estás cansado.',
  'Agradecé en el momento: cuesta poco y vale mucho.',
  'Lo urgente rara vez es lo importante.',
  'Antes de comprar algo, esperá 24 horas.',
  'Cambiá las contraseñas repetidas, hoy mismo.',
  'Elegí tus batallas: no todo merece una respuesta.',
  'Si no sabés por dónde empezar, empezá por lo más fácil.',
  'Estirá la espalda cada tanto, tu yo del futuro te lo agradece.'
]

export default {
  nombres: ['consejo', 'tip'],
  reaccion: '💡',
  descripcion: 'un consejo útil para el día',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`💡 ${azar(CONSEJOS)}`)
}

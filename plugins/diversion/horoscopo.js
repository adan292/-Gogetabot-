// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { negrita, barra, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { normalizar, hoyLocal } from '../../src/util.js'

const SIGNOS = {
  aries: ['Aries', '♈'], tauro: ['Tauro', '♉'], geminis: ['Géminis', '♊'], cancer: ['Cáncer', '♋'],
  leo: ['Leo', '♌'], virgo: ['Virgo', '♍'], libra: ['Libra', '♎'], escorpio: ['Escorpio', '♏'],
  sagitario: ['Sagitario', '♐'], capricornio: ['Capricornio', '♑'], acuario: ['Acuario', '♒'], piscis: ['Piscis', '♓']
}

const MENSAJES = [
  'Hoy te conviene ir despacio y mirar bien antes de decidir.',
  'Una buena noticia llega cuando menos la esperás.',
  'Es buen día para retomar algo que dejaste pendiente.',
  'Alguien cercano necesita escucharte más que aconsejarte.',
  'Animate a decir lo que pensás: te van a entender mejor de lo que creés.',
  'Evitá las discusiones de sobremesa, no valen la pena.',
  'La constancia de hoy se nota la semana que viene.',
  'Cuidá tu energía: decile que no a un plan que no te entusiasma.',
  'Un mensaje inesperado te va a sacar una sonrisa.',
  'Ordená un rincón de tu casa y vas a ordenar también la cabeza.',
  'No compares tu camino con el de otros: cada uno tiene su ritmo.',
  'Hoy la suerte juega a tu favor en los detalles chicos.'
]

const hash = (texto) => {
  let h = 7
  for (const c of texto) h = (h * 33 + c.charCodeAt(0)) % 1000003
  return h
}

export default {
  nombres: ['horoscopo', 'signo'],
  reaccion: '♓',
  descripcion: 'tu horóscopo de hoy (cambia cada día)',
  uso: 'horoscopo leo',
  categoria: 'diversion',
  ejecutar: (m) => {
    const clave = normalizar(m.args[0]).trim()
    if (!(clave in SIGNOS)) return m.reply(`Uso: horoscopo leo\n_${chica(`Signos: ${Object.values(SIGNOS).map(([n]) => n.toLowerCase()).join(', ')}.`)}_`)
    const [nombre, simbolo] = SIGNOS[clave]
    const hoy = hoyLocal(cfg.zonaHoraria)
    const nivel = (area) => hash(`${clave}|${hoy}|${area}`) % 101
    const linea = (emoji, titulo, area) => `${emoji} ${chica(titulo)}  ${barra(nivel(area))} ${nivel(area)}%`
    const mensaje = MENSAJES[hash(`${clave}|${hoy}|mensaje`) % MENSAJES.length]
    return m.reply([
      `${simbolo} ${negrita(`${fuenteTitulo(nombre)} · ${hoy}`)}`,
      linea('💘', 'Amor    ', 'amor'),
      linea('💰', 'Dinero  ', 'dinero'),
      linea('💪', 'Energía ', 'energia'),
      cursiva(chica(mensaje))
    ].join('\n'))
  }
}
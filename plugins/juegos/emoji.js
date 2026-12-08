// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const ACERTIJOS = JSON.parse(readFileSync(new URL('../../data/emoji.json', import.meta.url), 'utf8'))

const FILTROS = { pelicula: 'Película', peliculas: 'Película', serie: 'Serie / Anime', series: 'Serie / Anime', anime: 'Serie / Anime', juego: 'Videojuego', juegos: 'Videojuego', videojuego: 'Videojuego', argentina: 'Argentina', variado: 'Variado' }

const SPEC = {
  id: 'emoji',
  nombre: 'Emoji',
  icono: '🧩',
  premio: 50,
  segundos: 25,
  items: ACERTIJOS,
  filtro: (a, resto) => !resto.length || FILTROS[resto[0]] === a.categoria,
  vacio: () => 'No conozco esa categoría. Probá: pelicula, serie, juego, argentina o variado.',
  enunciado: (a) => `      ${a.emojis}\n\n_Categoría ▸ ${a.categoria}_\n_¿Qué representan estos emojis?_`,
  respuestas: (a) => [a.respuesta, ...(a.aliases || [])],
  mostrar: (a) => a.respuesta,
  pistas: (a) => {
    const palabras = a.respuesta.split(' ').length
    return [`🔤 ${palabras} ${palabras === 1 ? 'palabra' : 'palabras'}  ·  ${mascara(a.respuesta, 1)}`, `🔤 ${mascara(a.respuesta, 2)}`]
  }
}

export default {
  nombres: ['emoji', 'adivinaemoji'],
  reaccion: '🎭',
  descripcion: 'adiviná qué representan los emojis (películas, series, juegos y más)',
  uso: 'emoji [rondas] [pelicula|serie|juego|argentina|variado] [facil|medio|dificil]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}

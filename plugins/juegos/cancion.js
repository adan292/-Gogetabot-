// Zyrix Bot © Axelix09
import { rm } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { yta } from '../../src/scrapers/youtube.js'
import { ffmpeg } from '../multimedia/_multimedia.js'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { identidad, mismo, normalizar, esBot } from '../../src/util.js'
import { negrita, chica, arroba } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { cabecera, elegir, variantes, casi, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'
import { descargarTmp } from '../descargas/_medios.js'

const CANCIONES = [
  { titulo: 'Bohemian Rhapsody', artista: 'Queen' },
  { titulo: 'Another One Bites the Dust', artista: 'Queen' },
  { titulo: 'We Will Rock You', artista: 'Queen' },
  { titulo: 'Under Pressure', artista: 'Queen' },
  { titulo: 'Imagine', artista: 'John Lennon' },
  { titulo: 'Let It Be', artista: 'The Beatles' },
  { titulo: 'Hey Jude', artista: 'The Beatles' },
  { titulo: 'Come Together', artista: 'The Beatles' },
  { titulo: 'Yesterday', artista: 'The Beatles' },
  { titulo: 'Billie Jean', artista: 'Michael Jackson' },
  { titulo: 'Beat It', artista: 'Michael Jackson' },
  { titulo: 'Thriller', artista: 'Michael Jackson' },
  { titulo: 'Smells Like Teen Spirit', artista: 'Nirvana' },
  { titulo: 'Creep', artista: 'Radiohead' },
  { titulo: 'Wonderwall', artista: 'Oasis' },
  { titulo: 'Hotel California', artista: 'Eagles' },
  { titulo: 'Sweet Child O Mine', artista: 'Guns N Roses' },
  { titulo: 'November Rain', artista: 'Guns N Roses' },
  { titulo: 'Back In Black', artista: 'AC/DC' },
  { titulo: 'Highway to Hell', artista: 'AC/DC' },
  { titulo: 'Stairway to Heaven', artista: 'Led Zeppelin' },
  { titulo: 'Sweet Home Alabama', artista: 'Lynyrd Skynyrd' },
  { titulo: 'Purple Rain', artista: 'Prince' },
  { titulo: 'Livin on a Prayer', artista: 'Bon Jovi' },
  { titulo: 'With or Without You', artista: 'U2' },
  { titulo: 'Zombie', artista: 'The Cranberries' },
  { titulo: 'Losing My Religion', artista: 'R.E.M.' },
  { titulo: 'Californication', artista: 'Red Hot Chili Peppers' },
  { titulo: 'Otherside', artista: 'Red Hot Chili Peppers' },
  { titulo: 'Seven Nation Army', artista: 'The White Stripes' },
  { titulo: 'Mr Brightside', artista: 'The Killers' },
  { titulo: 'Numb', artista: 'Linkin Park' },
  { titulo: 'In The End', artista: 'Linkin Park' },
  { titulo: 'Chop Suey', artista: 'System of a Down' },
  { titulo: 'Enter Sandman', artista: 'Metallica' },
  { titulo: 'Nothing Else Matters', artista: 'Metallica' },
  { titulo: 'Lose Yourself', artista: 'Eminem' },
  { titulo: 'Without Me', artista: 'Eminem' },
  { titulo: 'In Da Club', artista: '50 Cent' },
  { titulo: 'Gods Plan', artista: 'Drake' },
  { titulo: 'Old Town Road', artista: 'Lil Nas X' },
  { titulo: 'Rolling in the Deep', artista: 'Adele' },
  { titulo: 'Someone Like You', artista: 'Adele' },
  { titulo: 'Hello', artista: 'Adele' },
  { titulo: 'Set Fire to the Rain', artista: 'Adele' },
  { titulo: 'Shape of You', artista: 'Ed Sheeran' },
  { titulo: 'Perfect', artista: 'Ed Sheeran' },
  { titulo: 'Photograph', artista: 'Ed Sheeran' },
  { titulo: 'Uptown Funk', artista: 'Mark Ronson' },
  { titulo: 'Blinding Lights', artista: 'The Weeknd' },
  { titulo: 'Starboy', artista: 'The Weeknd' },
  { titulo: 'Save Your Tears', artista: 'The Weeknd' },
  { titulo: 'Bad Guy', artista: 'Billie Eilish' },
  { titulo: 'Levitating', artista: 'Dua Lipa' },
  { titulo: 'New Rules', artista: 'Dua Lipa' },
  { titulo: 'Dont Start Now', artista: 'Dua Lipa' },
  { titulo: 'Viva La Vida', artista: 'Coldplay' },
  { titulo: 'Yellow', artista: 'Coldplay' },
  { titulo: 'The Scientist', artista: 'Coldplay' },
  { titulo: 'Fix You', artista: 'Coldplay' },
  { titulo: 'Counting Stars', artista: 'OneRepublic' },
  { titulo: 'Believer', artista: 'Imagine Dragons' },
  { titulo: 'Radioactive', artista: 'Imagine Dragons' },
  { titulo: 'Thunder', artista: 'Imagine Dragons' },
  { titulo: 'Faded', artista: 'Alan Walker' },
  { titulo: 'Dance Monkey', artista: 'Tones and I' },
  { titulo: 'Sweet but Psycho', artista: 'Ava Max' },
  { titulo: 'As It Was', artista: 'Harry Styles' },
  { titulo: 'Watermelon Sugar', artista: 'Harry Styles' },
  { titulo: 'Cruel Summer', artista: 'Taylor Swift' },
  { titulo: 'Blank Space', artista: 'Taylor Swift' },
  { titulo: 'Love Story', artista: 'Taylor Swift' },
  { titulo: 'Stay', artista: 'The Kid Laroi' },
  { titulo: 'Happier', artista: 'Marshmello' },
  { titulo: 'De Musica Ligera', artista: 'Soda Stereo' },
  { titulo: 'Persiana Americana', artista: 'Soda Stereo' },
  { titulo: 'En la Ciudad de la Furia', artista: 'Soda Stereo' },
  { titulo: 'Cuando Pase el Temblor', artista: 'Soda Stereo' },
  { titulo: 'Matador', artista: 'Los Fabulosos Cadillacs' },
  { titulo: 'Afuera', artista: 'Caifanes' },
  { titulo: 'La Celula Que Explota', artista: 'Jaguares' },
  { titulo: 'Lucha De Gigantes', artista: 'Nacha Pop' },
  { titulo: 'Me Gustas Tu', artista: 'Manu Chao' },
  { titulo: 'Oye Mi Amor', artista: 'Mana' },
  { titulo: 'Rayando el Sol', artista: 'Mana' },
  { titulo: 'Clavado en un Bar', artista: 'Mana' },
  { titulo: 'Eres', artista: 'Cafe Tacvba' },
  { titulo: 'Como Te Voy a Olvidar', artista: 'Los Angeles Azules' },
  { titulo: '17 Anos', artista: 'Los Angeles Azules' },
  { titulo: 'Nunca Es Suficiente', artista: 'Los Angeles Azules' },
  { titulo: 'El Liston de Tu Pelo', artista: 'Los Angeles Azules' },
  { titulo: 'La Playa', artista: 'La Oreja de Van Gogh' },
  { titulo: 'Rosas', artista: 'La Oreja de Van Gogh' },
  { titulo: '20 de Enero', artista: 'La Oreja de Van Gogh' },
  { titulo: 'Color Esperanza', artista: 'Diego Torres' },
  { titulo: 'Andar Conmigo', artista: 'Julieta Venegas' },
  { titulo: 'Me Voy', artista: 'Julieta Venegas' },
  { titulo: 'Limon y Sal', artista: 'Julieta Venegas' },
  { titulo: 'Corazon Partio', artista: 'Alejandro Sanz' },
  { titulo: 'Amiga Mia', artista: 'Alejandro Sanz' },
  { titulo: 'Hero', artista: 'Enrique Iglesias' },
  { titulo: 'La Camisa Negra', artista: 'Juanes' },
  { titulo: 'Me Enamora', artista: 'Juanes' },
  { titulo: 'A Dios le Pido', artista: 'Juanes' },
  { titulo: 'Darte un Beso', artista: 'Prince Royce' },
  { titulo: 'Corazon Sin Cara', artista: 'Prince Royce' },
  { titulo: 'Obsesion', artista: 'Aventura' },
  { titulo: 'Propuesta Indecente', artista: 'Romeo Santos' },
  { titulo: 'Eres Mia', artista: 'Romeo Santos' },
  { titulo: 'Hawai', artista: 'Maluma' },
  { titulo: 'Felices los 4', artista: 'Maluma' },
  { titulo: 'Chantaje', artista: 'Shakira' },
  { titulo: 'La Bicicleta', artista: 'Carlos Vives' },
  { titulo: 'Vivir Mi Vida', artista: 'Marc Anthony' },
  { titulo: 'Bailando', artista: 'Enrique Iglesias' },
  { titulo: 'Despacito', artista: 'Luis Fonsi' },
  { titulo: 'Gasolina', artista: 'Daddy Yankee' },
  { titulo: 'Con Altura', artista: 'Rosalía' },
  { titulo: 'Yo Perreo Sola', artista: 'Bad Bunny' },
  { titulo: 'Ojitos Lindos', artista: 'Bad Bunny' },
  { titulo: 'Dakiti', artista: 'Bad Bunny' },
  { titulo: 'Titi Me Pregunto', artista: 'Bad Bunny' },
  { titulo: 'Amorfoda', artista: 'Bad Bunny' },
  { titulo: 'Quevedo Bzrp Music Sessions Vol 52', artista: 'Bizarrap' },
  { titulo: 'Mon Amour', artista: 'zzoilo' },
  { titulo: 'China', artista: 'Anuel AA' },
  { titulo: 'Tusa', artista: 'Karol G' },
  { titulo: 'Provenza', artista: 'Karol G' },
  { titulo: 'Gatubela', artista: 'Karol G' },
  { titulo: 'Bichota', artista: 'Karol G' },
  { titulo: 'TQG', artista: 'Karol G' },
  { titulo: 'Una Noche En Medellin', artista: 'Cris Mj' },
  { titulo: 'Polka', artista: 'BB Asul' },
  { titulo: 'Ojos Marrones', artista: 'Lasso' },
  { titulo: 'Yandel 150', artista: 'Yandel' },
  { titulo: 'Ella Baila Sola', artista: 'Eslabon Armado' },
  { titulo: 'Se Preparo', artista: 'Ozuna' },
  { titulo: 'Criminal', artista: 'Ozuna' },
  { titulo: 'Mi Gente', artista: 'J Balvin' },
  { titulo: 'Ginza', artista: 'J Balvin' },
  { titulo: 'La Cancion', artista: 'J Balvin' },
  { titulo: 'Otro Trago', artista: 'Sech' },
  { titulo: 'Culpables', artista: 'Karol G' },
  { titulo: 'MIA', artista: 'Bad Bunny' }
]

const PREMIO = 80

const BONO_RAPIDO = 30

const SEGUNDOS = 45

const Recorte = (archivo, salida) => ffmpeg(['-ss', '30', '-t', '6', '-i', archivo, '-vn', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '96k', salida])

const tituloLimpio = (t) => String(t).split('(')[0].split('[')[0].replace(/official|video|audio|lyric|letra|hd|4k/gi, '').trim()

export default {
  nombres: ['cancion', 'adivinacancion'],
  descripcion: 'suena un fragmento y adivinás la canción (requiere ffmpeg en el host)',
  uso: 'cancion',
  categoria: 'juegos',
  espera: 20,
  ejecutar: async (m) => {
    if (!tomar(m, 'Adiviná la canción')) return
    const id = identidad(sock, m.sender)
    const chat = m.chat
    let archivo = null
    let recorte = null
    try {
      const cancion = elegir(`cancion:${chat}`, CANCIONES, 20)
      await m.reply(chica('🎧 Preparando tu canción... 🎶'))

      const r = await yta(`${cancion.artista} ${cancion.titulo} audio`)
      archivo = await descargarTmp(r.downloadUrl || r.url, { ext: 'mp3', maxMB: 15 })
      recorte = join(tmpdir(), `zyrix-cancion-${randomUUID()}.mp3`)
      try {
        await Recorte(archivo, recorte)
      } catch {
        await ffmpeg(['-ss', '5', '-t', '6', '-i', archivo, '-vn', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '96k', recorte])
      }

      const validas = variantes([tituloLimpio(cancion.titulo), cancion.titulo, ...(cancion.aliases || [])])
      const listaValidas = [...validas]

      await sock.sendAudio(chat, { path: recorte }, { mimetype: 'audio/mpeg' })
      await sock.sendText(chat, `${cabecera('🎧', 'Adiviná la canción', `⏱ ${SEGUNDOS} s`, dinero(PREMIO))}\n${chica('¿Qué canción es? Escribí el título.')}`)

      const inicio = Date.now()
      const fuera = new Set()
      let ganador = null
      while (Date.now() < inicio + SEGUNDOS * 1000) {
        const resp = await sock.waitForMessage((x) => {
          if (x.chat !== chat || x.fromMe || !x.text || bot.parse(x.text)) return false
          if (esBot(sock, x.sender)) return false
          const quien = identidad(sock, x.sender)
          if (fuera.has(quien)) return false
          const t = normalizar(x.text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
          if (!t) return false
          return validas.has(t) || casi(t, listaValidas)
        }, Math.max(inicio + SEGUNDOS * 1000 - Date.now(), 50))
        if (!resp) break
        const t = normalizar(resp.text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
        if (validas.has(t)) {
          ganador = resp
          break
        }
        fuera.add(identidad(sock, resp.sender))
        await sock.sendText(chat, `❌ ${arroba(resp.sender)} ${chica('no es, probá de nuevo.')}`, { mentions: [resp.sender] })
      }

      const titulo = `${cancion.titulo} · ${cancion.artista}`
      if (!ganador) {
        await sock.sendText(chat, `⌛ ${negrita(chica('Se acabó el tiempo'))}\n> ${chica('Era')} ▸ ${negrita(titulo)}`)
        return
      }
      const rapido = Date.now() - inicio < 10000
      const res = premiar(chat, identidad(sock, ganador.sender), 'cancion', PREMIO + (rapido ? BONO_RAPIDO : 0))
      await sock.sendText(chat, [
        `🎶 ${negrita(titulo)}`,
        `⚡ ${arroba(ganador.sender)} ${chica('la adivinó')}  ${chica(`Premio ▸ ▲ ${dinero(res.pagado)}${rapido ? ' (⚡ bono rapidez)' : ''}`)}`,
        notaTope(res, 'Adiviná la canción')
      ].filter(Boolean).join('\n'), { mentions: [ganador.sender] })
      await anunciarCierre(chat, res)
    } catch {
      await m.say(`😖 ${chica('No pude conseguir el fragmento ahora (necesito ffmpeg en el host y que YouTube responda). Probá de nuevo en un rato.')}`).catch(() => {})
    } finally {
      await rm(archivo, { force: true }).catch(() => {})
      await rm(recorte, { force: true }).catch(() => {})
      soltar(m)
    }
  }
}

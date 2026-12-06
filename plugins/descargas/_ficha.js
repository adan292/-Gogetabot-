// Zyrix Bot © Axelix09
import { negrita, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { corto } from '../menu/_texto.js'

export const PLATAFORMAS = {
  tiktok: { icono: '🎵', nombre: 'TikTok' },
  instagram: { icono: '📸', nombre: 'Instagram' },
  facebook: { icono: '📘', nombre: 'Facebook' },
  twitter: { icono: '🐦', nombre: 'X' },
  threads: { icono: '🧵', nombre: 'Threads' },
  pinterest: { icono: '📌', nombre: 'Pinterest' },
  youtube: { icono: '▶️', nombre: 'YouTube' },
  soundcloud: { icono: '🔊', nombre: 'SoundCloud' },
  gdrive: { icono: '📂', nombre: 'Google Drive' },
  mediafire: { icono: '🔥', nombre: 'MediaFire' },
  apk: { icono: '🤖', nombre: 'APK' },
  an1: { icono: '🎮', nombre: 'AN1' },
  libros: { icono: '📚', nombre: 'Libros' },
  deezer: { icono: '🎧', nombre: 'Deezer' },
  github: { icono: '📂', nombre: 'GitHub' },
  npm: { icono: '📦', nombre: 'npm' },
  kick: { icono: '🟩', nombre: 'Kick' },
  minecraft: { icono: '⛏️', nombre: 'Minecraft' },
  roblox: { icono: '🎮', nombre: 'Roblox' },
  snapchat: { icono: '👻', nombre: 'Snapchat' },
  telegram: { icono: '✈️', nombre: 'Telegram' },
  twitch: { icono: '🟣', nombre: 'Twitch' },
  whatsapp: { icono: '💬', nombre: 'WhatsApp' }
}

const cabeza = (plataforma, detalle) =>
  `${plataforma.icono} ${negrita(fuenteTitulo(plataforma.nombre))}${detalle ? `  ▸  ${chica(detalle)}` : ''}`

export const ficha = ({ plataforma, tipo, titulo, detalles = [] }) => {
  const t = titulo ? corto(titulo, 140) : null
  const tituloFinal = t ? (/https?:\/\//i.test(t) ? t : chica(t)) : null
  return [
    cabeza(plataforma, tipo),
    tituloFinal ? cursiva(tituloFinal) : null,
    ...detalles.filter(Boolean).map((d) => `> ${d}`)
  ].filter(Boolean).join('\n')
}

export const falla = (plataforma, razon) =>
  [
    cabeza(plataforma, 'no se pudo descargar'),
    `> ${chica(razon)}`,
    `> ${chica('Probá de nuevo en unos minutos o con otro enlace.')}`
  ].join('\n')

export const uso = (plataforma, ejemplo) =>
  `${cabeza(plataforma)}\n${chica('Pegá un enlace así:')} ${ejemplo}\n${cursiva(chica('También podés responder a un mensaje que lo tenga.'))}`

export const usoTexto = (plataforma, ejemplo) =>
  `${cabeza(plataforma)}\n${chica('Escribí qué buscás:')} ${ejemplo}\n${cursiva(chica('También podés responder a un mensaje con el texto.'))}`

export const enlaceInvalido = (plataforma) =>
  `${plataforma.icono} ${chica(`Ese enlace no parece ser de ${plataforma.nombre}. Revisalo y probá de nuevo.`)}`

export const segundos = (duracion) => {
  const partes = String(duracion || '').split(':').map(Number)
  if (!partes.length || partes.some((n) => !Number.isFinite(n))) return 0
  return partes.reduce((total, n) => total * 60 + n, 0)
}
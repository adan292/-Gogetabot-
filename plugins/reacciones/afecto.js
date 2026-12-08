// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { identidad, objetivo } from '../../src/util.js'
import { ACCIONES } from './_acciones.js'
import { estadisticas } from './_reacciones.js'

const TOP = 6

const mejorCompania = (id) => {
  const conteo = new Map()
  for (const e of Object.values(estadisticas)) {
    for (const [llave, n] of Object.entries(e.pares || {})) {
      const [a, b] = llave.split('>')
      if (a === id) conteo.set(b, (conteo.get(b) || 0) + n)
      else if (b === id) conteo.set(a, (conteo.get(a) || 0) + n)
    }
  }
  return [...conteo.entries()].sort((x, y) => y[1] - x[1])[0]
}

export default {
  nombres: ['afecto', 'miafecto'],
  reaccion: '💞',
  categoria: 'reacciones',
  descripcion: 'tu historial de reacciones: lo que diste y lo que recibiste',
  uso: 'afecto [@user]',
  ejecutar: (m) => {
    const quien = objetivo(m) || m.sender
    const id = identidad(sock, quien)
    const filas = Object.entries(estadisticas)
      .filter(([clave]) => ACCIONES[clave])
      .map(([clave, e]) => ({ accion: ACCIONES[clave], dados: e.dados?.[id] || 0, recibidos: e.recibidos?.[id] || 0 }))
      .filter((f) => f.dados || f.recibidos)
      .sort((a, b) => b.dados + b.recibidos - (a.dados + a.recibidos))
    if (!filas.length) return m.say(`💞 ${arroba(quien)} ${chica('todavía no tiene reacciones. Probá con')} ${m.prefix}abrazar @user`, { mentions: [quien] })
    const diste = filas.reduce((n, f) => n + f.dados, 0)
    const recibiste = filas.reduce((n, f) => n + f.recibidos, 0)
    const lineas = filas.slice(0, TOP).map((f) => `> ${f.accion.emoji} ${chica(`${f.accion.cosa[1]} ▸ dio ${f.dados} · recibió ${f.recibidos}`)}`)
    const favorita = mejorCompania(id)
    const mentions = [quien]
    const cierre = [`🏅 ${chica(`Total ▸ dio ${diste} · recibió ${recibiste}`)}`]
    if (favorita) {
      const jid = `${favorita[0]}@s.whatsapp.net`
      mentions.push(jid)
      cierre.push(`🤝 ${chica('Su persona de siempre')} ▸ ${arroba(jid)} (${favorita[1]})`)
    }
    return m.say([`💞 ${negrita(fuenteTitulo('AFECTO'))}  ▸  ${arroba(quien)}`, ...lineas, ...cierre].join('\n'), { mentions })
  }
}
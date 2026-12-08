// Zyrix Bot © Axelix09
import { rec, temporizadores, programar } from './_herramientas.js'
import { sock } from '../../src/contexto.js'

export default {
  preparar: () => {
    if (!sock.zyrixPrincipal) return
    for (const r of rec.lista) programar(r, true)
  },
  limpiar: () => {
    for (const t of temporizadores.values()) clearTimeout(t)
    temporizadores.clear()
  }
}

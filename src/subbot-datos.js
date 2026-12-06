// Zyrix Bot © Axelix09
import { crearStore } from './store.js'
import { rutaDatabase } from './rutas.js'

const almacen = crearStore(rutaDatabase('subbots.json'))
const ajustes = almacen.datos

ajustes.activado ??= true
ajustes.arranqueAuto ??= true
ajustes.maximo ??= 3
ajustes.vinculacionSegundos ??= 300
ajustes.primarios ??= {}
ajustes.sesiones ??= {}
ajustes.excluidos ??= {}

export { ajustes }
export const marcar = almacen.marcar

export const excluirGrupo = (numero, chat) => {
  ajustes.excluidos ??= {}
  const lista = (ajustes.excluidos[numero] ??= [])
  if (!lista.includes(chat)) lista.push(chat)
  marcar()
}

export const incluirGrupo = (numero, chat) => {
  const lista = ajustes.excluidos?.[numero]
  if (!lista?.includes(chat)) return false
  lista.splice(lista.indexOf(chat), 1)
  if (!lista.length) delete ajustes.excluidos[numero]
  marcar()
  return true
}

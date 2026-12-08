// Zyrix Bot © Axelix09
import { crearStore } from './store.js'
import { rutaDatabase } from './rutas.js'

const almacen = crearStore(rutaDatabase('global.json'))
const ajustes = almacen.datos

ajustes.modo ||= 'publico'
ajustes.negros ||= []
ajustes.off ||= []
ajustes.usos ||= {}
ajustes.total ||= 0

export { ajustes }
export const marcar = almacen.marcar

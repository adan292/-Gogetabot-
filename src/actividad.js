// Zyrix Bot © Axelix09
import { crearStore } from './store.js'
import { rutaDatabase } from './rutas.js'

export const actividad = crearStore(rutaDatabase('actividad.json'), { espera: 30000 })

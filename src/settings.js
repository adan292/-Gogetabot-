// Zyrix Bot © Axelix09
import { crearStore } from './store.js'
import { rutaDatabase } from './rutas.js'

const almacen = crearStore(rutaDatabase('settings.json'))
const VACIO = Object.freeze({})

export const grupo = (jid) => almacen.datos[jid] || VACIO

export const cambiar = (jid, clave, valor) => {
  const actual = almacen.datos[jid] || (almacen.datos[jid] = {})
  if (valor === undefined) delete actual[clave]
  else actual[clave] = valor
  almacen.marcar()
}

export const todos = () => Object.entries(almacen.datos)

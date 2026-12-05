// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { mongoActivo, mongoGuardar, mongoHidratar } from './mongo.js'

const activos = new Set()
const abiertos = new Map()

export const crearStore = (archivo, { espera = 2000 } = {}) => {
  const clave = path.resolve(archivo)
  if (abiertos.has(clave)) return abiertos.get(clave)
  let datos = {}
  try {
    datos = JSON.parse(fs.readFileSync(archivo, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') {
      const copia = `${archivo}.corrupto-${Date.now()}`
      try {
        fs.copyFileSync(archivo, copia)
        console.error(`[store ${archivo}] JSON ilegible; guardé una copia en ${copia}`)
      } catch {}
    }
  }
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) datos = {}

  const temporal = `${archivo}.tmp`
  const temporalSync = `${archivo}.sync.tmp`
  const claveMongo = path.basename(archivo)
  let mongoLista = !mongoActivo()
  let mongoPendiente = false
  let avisoMongo = false
  const ultimasEscriturasMongo = new Set()
  let revision = 0
  let guardada = 0
  let escribiendo = false
  let temporizador = null

  const escribir = async () => {
    if (escribiendo || revision === guardada) return
    escribiendo = true
    const objetivo = revision
    let fallo = false
    try {
      await fs.promises.mkdir(path.dirname(archivo), { recursive: true })
      await fs.promises.writeFile(temporal, JSON.stringify(datos))
      if (guardada < objetivo) {
        await fs.promises.rename(temporal, archivo)
        guardada = objetivo
      } else {
        await fs.promises.unlink(temporal).catch(() => {})
      }
    } catch (error) {
      fallo = true
      console.error(`[store ${archivo}]`, error.message)
    }
    escribiendo = false
    if (revision > guardada) programar()
    agendarMongo()
  }

  const agendarMongo = () => {
    if (!mongoActivo() || !mongoLista || !mongoPendiente) return
    mongoPendiente = false
    const tarea = mongoGuardar(claveMongo, datos)
      .catch((error) => {
        if (!avisoMongo) {
          avisoMongo = true
          console.error(`[store ${archivo}] no pude guardar en MongoDB:`, error.message)
        }
      })
      .finally(() => ultimasEscriturasMongo.delete(tarea))
    ultimasEscriturasMongo.add(tarea)
  }

  const programar = () => {
    if (temporizador) return
    temporizador = setTimeout(() => {
      temporizador = null
      escribir()
    }, espera)
    temporizador.unref?.()
  }

  const marcar = () => {
    revision++
    mongoPendiente = true
    programar()
  }

  const guardarYa = () => {
    clearTimeout(temporizador)
    temporizador = null
    if (revision === guardada) return
    const objetivo = revision
    try {
      fs.mkdirSync(path.dirname(archivo), { recursive: true })
      fs.writeFileSync(temporalSync, JSON.stringify(datos))
      fs.renameSync(temporalSync, archivo)
      guardada = objetivo
    } catch (error) {
      console.error(`[store ${archivo}]`, error.message)
    }
    agendarMongo()
  }

  if (!mongoLista) {
    mongoHidratar(claveMongo, datos)
      .then(() => {
        mongoLista = true
        marcar()
      })
      .catch((error) => {
        mongoLista = true
        console.error(`[store ${archivo}] MongoDB no disponible; sigo con archivos locales:`, error.message)
      })
  }

  const store = { datos, marcar, guardarYa, ultimasEscriturasMongo }
  activos.add(store)
  abiertos.set(clave, store)
  return store
}

export const guardarTodo = () => {
  const pendientes = []
  for (const store of activos) {
    store.guardarYa()
    for (const tarea of store.ultimasEscriturasMongo ?? []) pendientes.push(tarea)
  }
  return pendientes
}

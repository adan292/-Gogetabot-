// Zyrix Bot © Axelix09
import config from './config.js'
import { rutaDatabase } from './rutas.js'
import { crearStore } from './store.js'

const almacen = crearStore(rutaDatabase('usuarios.json'))
const datos = almacen.datos

export const MONEDA = config.moneda?.icono || '🪙'
export const MONEDA_SINGULAR = config.moneda?.singular || 'ZyrixCoin'
export const MONEDA_PLURAL = config.moneda?.plural || 'ZyrixCoins'
export const HORA_BANCO_MS = 3600000
export const COSTO_BANCO_HORA = 15
export const fichas = datos

export const ficha = (id) => datos[id] || (datos[id] = { monedas: 0 })
export const marcar = almacen.marcar
export const dinero = (n) => {
  const valor = Number(n)
  const nombre = Math.abs(valor) === 1 ? MONEDA_SINGULAR : MONEDA_PLURAL
  return `${MONEDA} ${valor.toLocaleString('es-AR')} ${nombre}`
}

export const sincronizarBanco = (id, ahora = Date.now()) => {
  const f = datos[id]
  if (!f || !(f.banco > 0)) {
    if (f?.bancoHasta) {
      f.bancoHasta = 0
      almacen.marcar()
    }
    return null
  }
  if (!f.bancoHasta) {
    f.bancoHasta = ahora + HORA_BANCO_MS
    almacen.marcar()
    return null
  }
  if (f.bancoHasta > ahora) return null

  if (f.bancoAuto) {
    if ((f.monedas || 0) >= COSTO_BANCO_HORA) {
      f.monedas -= COSTO_BANCO_HORA
      f.bancoHasta = ahora + HORA_BANCO_MS
      almacen.marcar()
      return { tipo: 'renovado', costo: COSTO_BANCO_HORA, chat: f.bancoChat, hasta: f.bancoHasta }
    }
    if (f.banco >= COSTO_BANCO_HORA) {
      f.banco -= COSTO_BANCO_HORA
      f.bancoHasta = f.banco > 0 ? ahora + HORA_BANCO_MS : 0
      almacen.marcar()
      return { tipo: 'renovado', costo: COSTO_BANCO_HORA, chat: f.bancoChat, hasta: f.bancoHasta }
    }
  }

  const devuelto = f.banco
  f.monedas = (f.monedas || 0) + devuelto
  f.banco = 0
  f.bancoHasta = 0
  almacen.marcar()
  return { tipo: 'vencido', monto: devuelto, autoFallido: Boolean(f.bancoAuto), chat: f.bancoChat }
}

export const saldo = (id) => {
  sincronizarBanco(id)
  return datos[id]?.monedas || 0
}

export const banco = (id) => {
  sincronizarBanco(id)
  return datos[id]?.banco || 0
}

export const bancoHasta = (id) => {
  sincronizarBanco(id)
  return datos[id]?.banco > 0 ? (datos[id]?.bancoHasta || 0) : 0
}

export const total = (id) => saldo(id) + banco(id)

export const sumar = (id, cantidad) => {
  sincronizarBanco(id)
  const f = ficha(id)
  f.monedas = Math.max(0, Math.floor((f.monedas || 0) + cantidad))
  almacen.marcar()
  return f.monedas
}

export const cobrar = (id, cantidad) => {
  sincronizarBanco(id)
  const n = Math.floor(cantidad)
  if (!Number.isFinite(n) || n <= 0) return false
  const actual = datos[id]?.monedas || 0
  if (actual < n) return false
  ficha(id).monedas = actual - n
  almacen.marcar()
  return true
}

export const mover = (id, cantidad) => {
  sincronizarBanco(id)
  const f = ficha(id)
  const n = Math.floor(cantidad)
  if (!Number.isFinite(n) || !n) return false
  if (n > 0) {
    if (n > (f.monedas || 0)) return false
    f.monedas -= n
    f.banco = (f.banco || 0) + n
  } else {
    if (-n > (f.banco || 0)) return false
    f.banco += n
    f.monedas = (f.monedas || 0) - n
    if (f.banco === 0) f.bancoHasta = 0
  }
  almacen.marcar()
  return true
}

export const extenderBanco = (id, horas, chat) => {
  sincronizarBanco(id)
  const f = ficha(id)
  const ahora = Date.now()
  const base = f.bancoHasta && f.bancoHasta > ahora ? f.bancoHasta : ahora
  f.bancoHasta = base + horas * HORA_BANCO_MS
  if (chat) f.bancoChat = chat
  almacen.marcar()
  return f.bancoHasta
}

export const ranking = (n = 10) =>
  Object.entries(datos)
    .map(([id, f]) => [id, { ...f, total: (f.monedas || 0) + (f.banco || 0) }])
    .filter(([, f]) => f.total > 0)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, n)

export const espera = (id, clave, ms) => {
  const f = ficha(id)
  const faltan = (f[clave] || 0) + ms - Date.now()
  if (faltan > 0) return faltan
  f[clave] = Date.now()
  almacen.marcar()
  return 0
}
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

export const ITEMS = {
  escudo: { icono: '🛡️', nombre: 'Escudo de racha', precio: 600, detalle: 'protege tu racha del diario una vez (máximo 3)' },
  espada: { icono: '⚔️', nombre: 'Espada de duelo', precio: 500, detalle: '+12 de golpe en cada duelo (una por duelo, máximo 5)' },
  pocion: { icono: '🧪', nombre: 'Poción de vida', precio: 300, detalle: 'cura 30 de vida en los duelos (una por uso, máximo 5)' },
  boost: { icono: '⚡', nombre: 'Boost x2', precio: 800, detalle: 'ingresos dobles por 24 horas' },
  vip: { icono: '🎫', nombre: 'Pase VIP', precio: 1500, detalle: 'enfriamientos a la mitad por 24 horas' }
}

export const APILABLES = { escudo: 3, espada: 5, pocion: 5 }

const DURACION_ITEM = 86400000

export const regalarItem = (id, clave) => {
  const item = ITEMS[clave]
  if (!item) return null
  const f = ficha(id)
  const tope = APILABLES[clave]
  if (tope) {
    if ((f.items?.[clave] || 0) >= tope) return null
    f.items = { ...f.items, [clave]: (f.items?.[clave] || 0) + 1 }
  } else {
    const claveHasta = clave === 'boost' ? 'boostHasta' : 'vipHasta'
    const ahora = Date.now()
    f[claveHasta] = Math.max(ahora, f[claveHasta] || 0) + DURACION_ITEM
  }
  almacen.marcar()
  return item
}

export const comprarItem = (id, clave) => {
  const item = ITEMS[clave]
  if (!item) return null
  const tope = APILABLES[clave]
  if (tope && (ficha(id).items?.[clave] || 0) >= tope) return null
  if (!cobrar(id, item.precio)) return null
  return regalarItem(id, clave)
}

export const cuantosItems = (id, clave) => ficha(id).items?.[clave] || 0

export const consumirItem = (id, clave) => {
  const f = ficha(id)
  if (!(f.items?.[clave] > 0)) return false
  f.items = { ...f.items, [clave]: f.items[clave] - 1 }
  almacen.marcar()
  return true
}

export const escudos = (id) => cuantosItems(id, 'escudo')

export const consumirEscudo = (id) => consumirItem(id, 'escudo')

export const boostResto = (id) => {
  const hasta = ficha(id).boostHasta || 0
  return hasta > Date.now() ? hasta - Date.now() : 0
}

export const vipResto = (id) => {
  const hasta = ficha(id).vipHasta || 0
  return hasta > Date.now() ? hasta - Date.now() : 0
}

export const pagaDe = (id, monto) => (boostResto(id) ? Math.max(1, Math.floor(monto * 2)) : monto)

export const enfriamientoDe = (id, ms) => (vipResto(id) ? Math.max(1000, Math.floor(ms / 2)) : ms)

export const encarcelar = (id, ms, motivo) => {
  const f = ficha(id)
  f.carcel = Date.now() + ms
  f.carcelMotivo = motivo || ''
  almacen.marcar()
}

export const carcelResto = (id) => {
  const f = datos[id]
  if (!f?.carcel || f.carcel <= Date.now()) return 0
  return f.carcel - Date.now()
}

export const motivoCarcel = (id) => datos[id]?.carcelMotivo || ''

export const espera = (id, clave, ms) => {
  const f = ficha(id)
  const faltan = (f[clave] || 0) + ms - Date.now()
  if (faltan > 0) return faltan
  f[clave] = Date.now()
  almacen.marcar()
  return 0
}
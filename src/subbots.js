// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createLauncher } from '@axel-dev09/zyrix'
import { createBot, vocabularioEs } from '@axel-dev09/zyrix/kit'
import config from './config.js'
import { conContexto, envolverUi } from './contexto.js'
import { instalar as instalarInteractivo } from './interactivo.js'
import { instalar as instalarControl } from './control.js'
import { ajustes, marcar } from './subbot-datos.js'
import { registrar, desregistrar, digitos } from './subbot-registry.js'
import { debeIgnorar, invalidarPolitica } from './subbot-policy.js'
import { instalarReacciones } from './reacciones.js'
import { ok, aviso, error as consolaError } from './consola.js'

const CARPETA = path.resolve('sesiones', 'subbots')
const CARPETA_VIEJA = path.resolve('session-subbots')
const MEMORIA_MINIMA_MB = 250
const MAX_SUBBOTS = 15
const MOTIVOS_MUERTOS = new Set(['loggedOut', 'badSession', 'forbidden', 'multideviceMismatch', 'invalid-phone', 'auth-error'])
const MENSAJES = {
  soloGrupo: '👨‍👩‍👧‍👦 Este comando es solo para grupos.',
  soloPrivado: '💬 Este comando es solo para el privado.',
  soloAdmin: '🛡️ Solo los admins pueden usarlo.',
  soloDueno: '👑 Solo el dueño del bot.',
  botAdmin: '🤖 Necesito ser admin para hacer eso.',
  espera: (s) => `⏳ Esperá ${s}s antes de repetirlo.`,
  error: '⚠️ Algo salió mal, probá de nuevo.'
}

const entradas = new Map()
const espera = (ms) => new Promise((resuelve) => setTimeout(resuelve, ms))

fs.mkdirSync(CARPETA, { recursive: true })

if (fs.existsSync(CARPETA_VIEJA) && !fs.existsSync(path.join(CARPETA, 'state.json'))) {
  try {
    fs.renameSync(CARPETA_VIEJA, CARPETA)
  } catch {
    fs.cpSync(CARPETA_VIEJA, CARPETA, { recursive: true })
    fs.rmSync(CARPETA_VIEJA, { recursive: true, force: true })
  }
  aviso('Sesiones de sub-bots migradas a sesiones/subbots')
}

const carpetaSesion = (numero) => path.join(CARPETA, numero)
const archivoPausa = (numero) => path.join(carpetaSesion(numero), '.paused')
const borrarSesion = (numero) => fs.rmSync(carpetaSesion(numero), { recursive: true, force: true })

const credsDe = (numero) => {
  try {
    const estado = JSON.parse(fs.readFileSync(path.join(carpetaSesion(numero), 'state.json'), 'utf8'))
    if (estado?.creds) return estado.creds
  } catch {}
  try {
    return JSON.parse(fs.readFileSync(path.join(carpetaSesion(numero), 'creds.json'), 'utf8'))
  } catch {
    return null
  }
}

export const tieneSesion = (numero) => Boolean(credsDe(numero)?.registered)
export const estaPausado = (numero) => fs.existsSync(archivoPausa(numero))
export const estaActivo = (numero) => entradas.has(String(numero))
export const listaActivos = () => [...entradas.keys()]
export const totalActivos = () => entradas.size
export const subbotsHabilitados = () => Boolean(ajustes.activado)
export const limiteActivos = () => MAX_SUBBOTS
export const duenoDe = (numero) => ajustes.sesiones?.[String(numero)]?.dueno || null
export const codigoPendiente = (numero) => entradas.get(String(numero))?.codigo || null
export const entradaDe = (numero) => entradas.get(String(numero)) || null

export const listarSesiones = () => {
  let nombres = []
  try {
    nombres = fs.readdirSync(CARPETA, { withFileTypes: true })
      .filter((item) => item.isDirectory() && /^\d{8,15}$/.test(item.name))
      .map((item) => item.name)
  } catch {}
  return nombres.map((numero) => ({
    numero,
    activo: entradas.has(numero),
    pausado: estaPausado(numero),
    conSesion: tieneSesion(numero),
    dueno: duenoDe(numero)
  }))
}

const memoriaSuficiente = () => os.freemem() / (1024 * 1024) >= MEMORIA_MINIMA_MB

const notificar = (entrada, nombre, ...args) => {
  Promise.resolve()
    .then(() => entrada.hooks?.[nombre]?.(...args))
    .catch(() => {})
}

const limpiarTemporizador = (entrada) => {
  if (entrada.temporizador) clearTimeout(entrada.temporizador)
  entrada.temporizador = null
}

const acumular = (entrada) => {
  const sesion = ajustes.sesiones?.[entrada.numero]
  if (!sesion) return
  if (entrada.inicio) {
    sesion.msConectado = (sesion.msConectado || 0) + (Date.now() - entrada.inicio)
    entrada.inicio = null
  }
  if (entrada.stats) {
    sesion.mensajes = (sesion.mensajes || 0) + entrada.stats.mensajes
    sesion.comandos = (sesion.comandos || 0) + entrada.stats.comandos
    entrada.stats.mensajes = 0
    entrada.stats.comandos = 0
  }
  marcar()
}

const expirar = async (entrada) => {
  if (entradas.get(entrada.numero) !== entrada || !entrada.fresco) return
  entradas.delete(entrada.numero)
  desregistrar(entrada.numero)
  await entrada.launcher.stop().catch(() => {})
  borrarSesion(entrada.numero)
  aviso(`[subbots] +${entrada.numero} no se vinculó a tiempo; sesión descartada`)
  acumular(entrada)
  notificar(entrada, 'alExpirar')
}

const abrirEntrada = (entrada) => {
  limpiarTemporizador(entrada)
  entrada.codigo = null
  acumular(entrada)
  entrada.inicio = Date.now()
  entrada.stats = { mensajes: 0, comandos: 0 }
  invalidarPolitica()
  const sesion = ajustes.sesiones?.[entrada.numero]
  if (sesion) {
    sesion.ultimaConexion = Date.now()
    sesion.vinculos = (sesion.vinculos || 0) + 1
    marcar()
  }
  if (entrada.fresco) {
    entrada.fresco = false
    ok(`[subbots] Vinculado +${entrada.numero} 🎉`)
    entrada.sock.sendMessage(`${entrada.numero}@s.whatsapp.net`, {
      text: `『 ✅ 』 *SUB-BOT ACTIVO*\n\n> ¡Tu sesión arrancó bien! 🥳\n> Tu número ahora funciona como *${config.nombre}* 😎\n> Probá *${config.prefijos[0]}menu* para ver los comandos.`
    }).catch(() => {})
  }
  if (!entrada.anunciado) {
    entrada.anunciado = true
    notificar(entrada, 'alAbrir')
  }
}

const falloEntrada = (entrada, { reason } = {}) => {
  limpiarTemporizador(entrada)
  acumular(entrada)
  if (entradas.get(entrada.numero) === entrada) entradas.delete(entrada.numero)
  desregistrar(entrada.numero)
  if (MOTIVOS_MUERTOS.has(reason) || !tieneSesion(entrada.numero)) {
    borrarSesion(entrada.numero)
    consolaError(`[subbots] Sesión eliminada +${entrada.numero} (${reason || 'sin motivo'})`)
    notificar(entrada, 'alCerrar', reason)
    return
  }
  aviso(`[subbots] +${entrada.numero} detenido (${reason || 'sin motivo'}); la sesión queda guardada`)
  notificar(entrada, 'alCerrar', reason)
}

const crearBotSubbot = (sock, numero, entrada) => {
  const botSub = createBot(sock, {
    vocabulario: vocabularioEs,
    prefijo: config.prefijos,
    duenos: config.duenos,
    espera: config.cooldown,
    leerAuto: true,
    ignoreSelf: false,
    mensajes: MENSAJES
  })
  botSub.startedAt = Date.now()
  botSub.config = config
  envolverUi(sock)
  sock.isSubBot = true
  sock.subbotNumero = numero
  const original = botSub.handler
  const envuelto = (m) => conContexto(botSub, sock, async () => {
    if (entrada.stats) entrada.stats.mensajes++
    if (await debeIgnorar(sock, m.chat)) return
    await original(m)
  })
  sock.off('message', original)
  sock.on('message', envuelto)
  botSub.handler = envuelto
  instalarReacciones(botSub)
  botSub.on('command', () => {
    if (entrada.stats) entrada.stats.comandos++
  })
  botSub.on('command.error', ({ command }) => {
    if (command && entrada.stats) entrada.stats.comandos++
  })
  instalarInteractivo(botSub)
  instalarControl(botSub)
  const carga = conContexto(botSub, sock, () => botSub.loadPlugins('./plugins', { watch: false, recursive: true }))
  carga.catch((e) => consolaError(`[subbots] +${numero} no cargó los plugins: ${e?.message || e}`))
  botSub.use(async (_m, next) => {
    await carga.catch(() => {})
    return next()
  })
  return botSub
}

export const iniciarSubBot = (numero, hooks = {}) => {
  numero = String(numero)
  if (entradas.has(numero)) return entradas.get(numero)
  if (entradas.size >= limiteActivos()) {
    aviso(`[subbots] Límite de ${limiteActivos()} instancias alcanzado; rechazo +${numero}`)
    return null
  }
  if (!memoriaSuficiente()) {
    aviso(`[subbots] Memoria insuficiente para levantar +${numero}`)
    return null
  }
  fs.mkdirSync(carpetaSesion(numero), { recursive: true })
  fs.rmSync(archivoPausa(numero), { force: true })
  ajustes.sesiones[numero] ??= {
    dueno: hooks.dueno || numero,
    creado: Date.now(),
    msConectado: 0,
    mensajes: 0,
    comandos: 0,
    vinculos: 0
  }
  if (hooks.dueno) ajustes.sesiones[numero].dueno = hooks.dueno
  marcar()

  const entrada = {
    numero,
    hooks,
    launcher: null,
    sock: null,
    temporizador: null,
    codigo: null,
    inicio: null,
    stats: { mensajes: 0, comandos: 0 },
    fresco: !tieneSesion(numero),
    anunciado: false
  }

  entrada.launcher = createLauncher({
    session: carpetaSesion(numero),
    phoneNumber: numero,
    signals: false,
    exit: false,
    printCode: false,
    autoReset: false,
    maxRelaunches: 8,
    reconnect: true,
    browser: ['Ubuntu', 'Chrome', '22.04.4'],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    queryTimeoutMs: 20000,
    setup: (sock) => {
      entrada.sock = sock
      return crearBotSubbot(sock, numero, entrada)
    },
    on: {
      'pairing-code': (_c, formatted) => {
        entrada.codigo = formatted
        if (!entrada.temporizador) {
          entrada.temporizador = setTimeout(
            () => void expirar(entrada),
            Math.max(60, Number(ajustes.vinculacionSegundos) || 300) * 1000
          )
        }
        notificar(entrada, 'alCodigo', formatted)
      },
      open: () => abrirEntrada(entrada),
      fatal: (info) => falloEntrada(entrada, info),
      issue: ({ type, name, code, error }) => {
        if (process.env.DEBUG) aviso(`[subbots:${numero}:${type}] ${name || code || error?.message || ''}`)
      }
    }
  })

  entradas.set(numero, entrada)
  registrar(numero)
  invalidarPolitica()
  entrada.launcher.start().catch((e) => consolaError(`[subbots] +${numero} no arrancó: ${e?.message || e}`))
  return entrada
}

export const pausarSubBot = async (numero) => {
  numero = String(numero)
  const entrada = entradas.get(numero)
  entradas.delete(numero)
  desregistrar(numero)
  invalidarPolitica()
  if (fs.existsSync(carpetaSesion(numero))) fs.writeFileSync(archivoPausa(numero), 'true')
  marcar()
  if (!entrada) return
  limpiarTemporizador(entrada)
  acumular(entrada)
  await entrada.launcher.stop().catch(() => {})
}

export const pausarTodos = async () => {
  const numeros = listaActivos()
  for (const numero of numeros) await pausarSubBot(numero)
  return numeros.length
}

export const borrarSubBot = async (numero) => {
  numero = String(numero)
  const entrada = entradas.get(numero)
  entradas.delete(numero)
  desregistrar(numero)
  for (const [chat, primario] of Object.entries(ajustes.primarios || {})) {
    if (digitos(primario) === numero) delete ajustes.primarios[chat]
  }
  delete ajustes.excluidos?.[numero]
  delete ajustes.sesiones[numero]
  marcar()
  invalidarPolitica()
  if (entrada) {
    limpiarTemporizador(entrada)
    await entrada.launcher.logout().catch(() => {})
  }
  borrarSesion(numero)
}

export const statsSubBots = () => {
  const ahora = Date.now()
  const filas = []
  const vistas = new Set()
  for (const [numero, entrada] of entradas) {
    const sesion = ajustes.sesiones?.[numero] || {}
    filas.push({
      numero,
      estado: entrada.sock?.isOpen ? 'activo' : entrada.fresco ? 'vinculando' : 'conectando',
      dueno: sesion.dueno || null,
      creado: sesion.creado || null,
      ultima: sesion.ultimaConexion || null,
      msConectado: (sesion.msConectado || 0) + (entrada.inicio ? ahora - entrada.inicio : 0),
      mensajes: (sesion.mensajes || 0) + (entrada.stats?.mensajes || 0),
      comandos: (sesion.comandos || 0) + (entrada.stats?.comandos || 0),
      activoAhora: entrada.inicio ? ahora - entrada.inicio : 0
    })
    vistas.add(numero)
  }
  for (const s of listarSesiones()) {
    if (vistas.has(s.numero)) continue
    const sesion = ajustes.sesiones?.[s.numero] || {}
    filas.push({
      numero: s.numero,
      estado: s.pausado ? 'pausado' : s.conSesion ? 'guardado' : 'sinVincular',
      dueno: sesion.dueno || null,
      creado: sesion.creado || null,
      ultima: sesion.ultimaConexion || null,
      msConectado: sesion.msConectado || 0,
      mensajes: sesion.mensajes || 0,
      comandos: sesion.comandos || 0,
      activoAhora: 0
    })
  }
  return filas
}

export const arranqueAutomatico = async () => {
  if (!subbotsHabilitados() || !ajustes.arranqueAuto) return
  const nombres = fs.readdirSync(CARPETA, { withFileTypes: true })
    .filter((item) => item.isDirectory() && /^\d{8,15}$/.test(item.name))
    .map((item) => item.name)
  for (const numero of nombres) {
    if (!tieneSesion(numero) && !estaPausado(numero)) borrarSesion(numero)
  }
  const elegibles = nombres.filter((numero) => tieneSesion(numero) && !estaPausado(numero)).slice(0, limiteActivos())
  if (!elegibles.length) return
  ok(`[subbots] Iniciando ${elegibles.length} sub-bot(s) guardados...`)
  for (const numero of elegibles) {
    if (!memoriaSuficiente()) {
      aviso('[subbots] Frené el arranque automático por falta de memoria')
      break
    }
    iniciarSubBot(numero)
    await espera(2000)
  }
}

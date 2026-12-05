// Zyrix Bot © Axelix09
import { start, promptPhone } from '@axel-dev09/zyrix'
import { createBot, vocabularioEs } from '@axel-dev09/zyrix/kit'
import config from './src/config.js'
import { banner, ok, aviso, error, info, cmd } from './src/consola.js'
import { instalar as instalarInteractivo } from './src/interactivo.js'
import { guardarTodo } from './src/store.js'
import { mongoActivo, mongoCerrar } from './src/mongo.js'
import { instalar as instalarControl } from './src/control.js'
import { enlazar } from './src/contexto.js'

process.on('unhandledRejection', (e) => error(e?.message || String(e)))
process.on('uncaughtException', (e) => error(e?.message || String(e)))
process.on('exit', guardarTodo)

info('Iniciando Zyrix Bot...')

if (!mongoActivo()) aviso('MongoDB no está configurado: los datos se guardan en JSON local')

await start({
  session: './session',
  phoneNumber: config.numero || (() => promptPhone('Número (con código de país, sin +): ')),
  browser: ['Ubuntu', 'Chrome', '22.04.4'],
  autoReset: true,
  maxRelaunches: 12,
  relaunchWindowMs: 10 * 60 * 1000,
  relaunchDelayMs: 3000,
  reconnect: true,
  maxReconnectAttempts: Infinity,
  signals: true,
  setup: (sock) => {
    const bot = createBot(sock, {
      vocabulario: vocabularioEs,
      prefijo: config.prefijos,
      duenos: config.duenos,
      espera: config.cooldown,
      leerAuto: true,
      mensajes: {
        soloGrupo: '👨‍👩‍👧 Este comando es solo para grupos.',
        soloPrivado: '💬 Este comando es solo para el privado.',
        soloAdmin: '🛡️ Solo los admins pueden usarlo.',
        soloDueno: '👑 Solo el dueño del bot.',
        botAdmin: '🤖 Necesito ser admin para hacer eso.',
        espera: (s) => `⏳ Esperá ${s}s antes de repetirlo.`,
        error: '⚠️ Algo salió mal, probá de nuevo.'
      }
    })
    bot.startedAt = Date.now()
    bot.config = config
    let pluginsListos
    const pluginsListosPromise = new Promise((resolve) => { pluginsListos = resolve })
    bot.use(async (_m, next) => {
      await pluginsListosPromise
      return next()
    })
    enlazar(bot)

    instalarInteractivo(bot)
    instalarControl(bot)

    const nombresGrupos = new Map()
    const nombreGrupo = async (chat) => {
      const cacheado = nombresGrupos.get(chat)
      if (cacheado !== undefined) return cacheado
      let nombre = null
      try {
        nombre = (await sock.groupMetadata(chat))?.subject || null
      } catch {}
      if (nombre) nombresGrupos.set(chat, nombre)
      return nombre
    }

    bot.on('command', ({ m, command }) => {
      m.react('✅').catch(() => {})
      const nombre = command?.names?.[0] || m.command || '?'
      const usuario = m.pushName || m.number || m.sender
      if (m.isGroup) {
        nombreGrupo(m.chat).then((grupo) => cmd({
          comando: `${m.prefix}${nombre}`,
          usuario,
          grupo: grupo || m.chat
        })).catch(() => {})
      } else {
        cmd({ comando: `${m.prefix}${nombre}`, usuario })
      }
    })
    bot.on('command.error', ({ m, command, error: e }) => {
      error(`[${command?.names?.[0] ?? '?'}] ${e?.message || e}`)
      m?.react?.('❌').catch(() => {})
    })
    bot.on('command.denied', ({ m }) => m.react('🚫').catch(() => {}))
    bot.on('plugin.error', ({ file, error: e }) => error(`plugin ${file}: ${e?.message || e}`))

    const inicioPlugins = Date.now()
    bot.loadPlugins('./plugins', {
      watch: process.env.NODE_ENV !== 'production',
      recursive: true
    }).then(({ loaded, failed }) => {
      ok(`Plugins: ${loaded.length} cargados${failed.length ? `, ${failed.length} con error` : ''} en ${Date.now() - inicioPlugins} ms`)
    }).catch((e) => {
      error(`No se pudieron cargar los plugins: ${e?.message || e}`)
    }).finally(() => pluginsListos())
    return () => {
      bot.stop()
      Promise.allSettled(guardarTodo()).finally(() => mongoCerrar())
    }
  },
  on: {
    'pairing-code': (_c, formatted) => info(`Código de vinculación: ${formatted}`),
    open: () => {
      banner({
        nombre: config.nombre,
        prefijos: config.prefijos,
        duenos: config.duenos,
        mongo: mongoActivo()
      })
      ok('Conectado a WhatsApp')
    },
    status: ({ state, reason, name, restart }) => {
      if (state !== 'reconnecting') return
      const motivo = Number(reason) === 1006 ? 'cierre anormal del WebSocket (1006)' : name || reason
      aviso(`Reconectando (${motivo}${restart ? ', reinicio requerido' : ''})...`)
    },
    issue: ({ type, code, name, hostname, error: e }) => {
      const detalle = [type, code, name, hostname].filter(Boolean).join(' · ')
      if (type === 'dns' || type === 'network' || type === 'websocket-handshake') {
        aviso(`Problema de conexión (${detalle})${e?.message ? `: ${e.message}` : ''}. Zyrix reintentará.`)
        return
      }
      error(`Problema de conexión (${detalle})${e?.message ? `: ${e.message}` : ''}`)
    },
    fatal: ({ reason }) => error(`Conexión perdida: ${reason}`)
  }
})

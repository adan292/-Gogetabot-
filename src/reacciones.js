export const instalarReacciones = (bot) => {
  const reacciones = new Map()
  const comandoOriginal = bot.command.bind(bot)
  bot.command = (...argumentos) => {
    const def = argumentos[0] && typeof argumentos[0] === 'object' && !Array.isArray(argumentos[0]) ? argumentos[0] : argumentos[2]
    const nombres = def?.nombres || def?.names || def?.command || def?.name
    if (nombres) {
      const emoji = def.reaccion ? String(def.reaccion) : null
      for (const nombre of [].concat(nombres)) {
        const clave = String(nombre).toLowerCase()
        if (emoji) reacciones.set(clave, emoji)
        else reacciones.delete(clave)
      }
    }
    return comandoOriginal(...argumentos)
  }
  bot.use((m, next) => {
    const parsed = bot.parse(m.text)
    if (parsed && bot.names.has(parsed.name) && m.reaccion !== (reacciones.get(parsed.name) || '✅')) {
      m.reaccion = reacciones.get(parsed.name) || '✅'
      m.react(m.reaccion).catch(() => {})
    }
    return next()
  })
  return reacciones
}

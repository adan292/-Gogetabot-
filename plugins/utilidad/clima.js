// Zyrix Bot © Axelix09
import { tarjeta, negrita } from '../../src/ui.js'
import { pedirJson } from '../../src/util.js'

const lluvia = (dia) => Math.max(0, ...(dia?.hourly || []).map((h) => Number(h.chanceofrain) || 0))

export default {
  nombres: ['clima'],
  reaccion: '⛅',
  descripcion: 'clima de una ciudad',
  uso: 'clima Buenos Aires',
  categoria: 'utilidad',
  espera: 10,
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: clima Buenos Aires')
    const d = await pedirJson(`https://wttr.in/${encodeURIComponent(m.argText)}?format=j1&lang=es`).catch(() => null)
    const c = d?.current_condition?.[0]
    if (!c) return m.reply('No pude obtener el clima ahora. Probá de nuevo o con otra ciudad.')
    const lugar = d.nearest_area?.[0]?.areaName?.[0]?.value || m.argText
    const desc = c.lang_es?.[0]?.value || c.weatherDesc?.[0]?.value || ''
    await m.reply(tarjeta(`Clima en ${lugar}`, [
      `🌡️ ${negrita(`${c.temp_C}°C`)} (sensación ${c.FeelsLikeC}°C)`,
      `☁️ ${desc}`,
      `💧 Humedad: ${c.humidity}%`,
      `💨 Viento: ${c.windspeedKmph} km/h`,
      ...(d.weather || []).slice(0, 3).map((x, i) => `📅 ${['Hoy', 'Mañana', 'Pasado'][i]}: ${x.mintempC}° a ${x.maxtempC}° · lluvia ${lluvia(x)}%`)
    ]))
  }
}

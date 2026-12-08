// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'

export const CARPETA_DATA = './data'
export const CARPETA_DATABASE = process.env.ZYRIX_DATABASE || './database'

let avisada = false

export const rutaDatabase = (nombre) => {
  const destino = path.join(CARPETA_DATABASE, nombre)
  const viejo = path.join(CARPETA_DATA, nombre)
  try {
    fs.mkdirSync(CARPETA_DATABASE, { recursive: true })
    if (!fs.existsSync(destino) && fs.existsSync(viejo)) {
      fs.copyFileSync(viejo, destino)
      fs.renameSync(viejo, `${viejo}.migrado`)
      console.log(`[database] ${nombre} pasó de ${CARPETA_DATA}/ a ${CARPETA_DATABASE}/ (el original quedó como ${nombre}.migrado)`)
    }
  } catch (error) {
    if (!avisada) {
      avisada = true
      console.error('[database] no pude migrar los archivos viejos:', error.message)
    }
  }
  return destino
}

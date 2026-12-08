// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function gdriveInfo(consulta) {
  const d = await lux('/api/gdrive', { url: String(consulta || '').trim() })
  const enlace = d?.downloadUrl || d?.download
  if (!enlace) throw new Error('Google Drive no devolvió enlace de descarga.')
  return {
    status: 'ready',
    provider: 'LuxInfinity',
    title: d.name || d.fileName || 'Google Drive',
    filename: d.fileName || d.name || 'archivo-gdrive',
    size: d.fileSize || 'desconocido',
    mimetype: d.mimetype || 'application/octet-stream',
    url: enlace,
    link: d.url || ''
  }
}

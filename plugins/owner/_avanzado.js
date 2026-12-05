// Zyrix Bot © Axelix09
export const OWNER = { soloDueno: true, oculto: true, categoria: 'owner' }

export const LIMITE_SALIDA = 3500

export const salida = (valor) => String(valor ?? '(sin resultado)').slice(0, LIMITE_SALIDA)

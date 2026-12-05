// Zyrix Bot © Axelix09
import { fichas } from '../../src/economia.js'

export const CAT = { categoria: 'utilidad' }

export const noop = () => {}

export const ausentes = new Set(Object.entries(fichas).filter(([, f]) => f.afk).map(([id]) => id))
// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'

export const datos = JSON.parse(readFileSync(new URL('../../data/diversion.json', import.meta.url), 'utf8'))
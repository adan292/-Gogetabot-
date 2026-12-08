// Zyrix Bot © Axelix09
import { texto } from './_herramientas.js'

const TABLA = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' }

export default texto('leet', ['1337'], 'texto en lenguaje hacker (leet)', (t) => t.replace(/[aeiost]/gi, (c) => TABLA[c.toLowerCase()]), '💻')

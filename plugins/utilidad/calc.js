// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'

const FUNCIONES = { sqrt: Math.sqrt, raiz: Math.sqrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log10, ln: Math.log, exp: Math.exp }

const CONSTANTES = { pi: Math.PI, e: Math.E }

export const evaluar = (texto) => {
  const fuente = String(texto).toLowerCase().replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^')
  const fichas = fuente.match(/\d+(?:\.\d+)?|\.\d+|[a-z]+|[-+*/^%()]|\S/g) || []
  let i = 0
  const ver = () => fichas[i]
  const tomar = () => fichas[i++]

  const cerrar = () => {
    if (tomar() !== ')') throw new Error('paréntesis')
  }

  const atomo = () => {
    const f = tomar()
    if (f === undefined) throw new Error('expresión incompleta')
    if (/^[\d.]/.test(f)) return Number(f)
    if (f === '(') {
      const v = expresion()
      cerrar()
      return v
    }
    if (Object.hasOwn(CONSTANTES, f)) return CONSTANTES[f]
    if (Object.hasOwn(FUNCIONES, f)) {
      if (tomar() !== '(') throw new Error('falta paréntesis')
      const v = expresion()
      cerrar()
      return FUNCIONES[f](v)
    }
    throw new Error('símbolo no válido')
  }

  const potencia = () => {
    const base = atomo()
    if (ver() === '^') {
      tomar()
      return base ** unario()
    }
    return base
  }

  const unario = () => {
    if (ver() === '-') {
      tomar()
      return -unario()
    }
    if (ver() === '+') {
      tomar()
      return unario()
    }
    return potencia()
  }

  const termino = () => {
    let v = unario()
    while (['*', '/', '%'].includes(ver())) {
      const o = tomar()
      const d = unario()
      v = o === '*' ? v * d : o === '/' ? v / d : v % d
    }
    return v
  }

  const expresion = () => {
    let v = termino()
    while (ver() === '+' || ver() === '-') {
      const o = tomar()
      const d = termino()
      v = o === '+' ? v + d : v - d
    }
    return v
  }

  const resultado = expresion()
  if (i < fichas.length) throw new Error('sobra algo')
  return resultado
}

export default {
  nombres: ['calc'],
  reaccion: '🧮',
  descripcion: 'calculadora con raíces, potencias y más',
  uso: 'calc 2*(3+4)',
  categoria: 'utilidad',
  ejecutar: (m) => {
    if (!m.argText || m.argText.length > 100) return m.reply('Uso: calc 2*(3+4)\n_También: sqrt(16), 2^10, pi, 10%3, round(2.5), log(100)_')
    try {
      const r = evaluar(m.argText)
      return m.reply(Number.isFinite(r) ? `🧮 ${m.argText} = ${negrita(+r.toFixed(8))}` : 'Resultado inválido (¿dividiste por cero?).')
    } catch {
      return m.reply('Expresión inválida. Revisá los paréntesis y los símbolos.')
    }
  }
}

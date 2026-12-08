// Zyrix Bot © Axelix09
import { VENTANA, rafagas } from './_moderacion.js'

let barrido

export default {
  preparar: () => {
    barrido = setInterval(() => {
      const ahora = Date.now()
      for (const [clave, lista] of rafagas) if (ahora - lista[lista.length - 1] > VENTANA) rafagas.delete(clave)
    }, 60000)
    barrido.unref?.()
  },
  limpiar: () => clearInterval(barrido)
}

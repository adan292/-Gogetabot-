// Zyrix Bot © Axelix09
const activos = new Set()
let socketPrincipal

export const digitos = (valor) => String(valor || '').split('@')[0].split(':')[0].replace(/\D/g, '')

export const registrar = (numero) => activos.add(String(numero))
export const desregistrar = (numero) => activos.delete(String(numero))
export const numerosActivos = () => [...activos]

export const definirSocketPrincipal = (sock) => { socketPrincipal = sock }

export const principalConectado = () => Boolean(socketPrincipal?.isOpen)

export const numeroPrincipal = () => {
  try {
    return digitos(socketPrincipal?.auth?.state?.creds?.me?.id)
  } catch {
    return ''
  }
}

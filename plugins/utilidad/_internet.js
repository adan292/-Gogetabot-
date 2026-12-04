export const plata = (n) => (typeof n === 'number' ? `$${n.toLocaleString('es-AR')}` : '—')

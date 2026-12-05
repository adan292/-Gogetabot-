const duenos = ['+639559603767']

const numero = ''
const canal = 'https://whatsapp.com/channel/0029Vb7OVMwJf05bKntqZx1G'

export default {
  nombre: 'Gogeta Bot',
  canal: 'https://whatsapp.com/channel/0029Vb7OVMwJf05bKntqZx1G'
  numero,
  duenos,
  prefijos: ['%'],
  cooldown: 3,
  zonaHoraria: 'America/Argentina/Buenos_Aires',
  listaInteractiva: true,
  advertenciasMax: 3,
  descargas: { maxMB: 100, maxMinutosAudio: 30, maxMinutosVideo: 15, simultaneas: 3 },
  bienvenida: '👋 ¡Bienvenido/a {usuario} a *{grupo}*! Leé las reglas del grupo.',
  despedida: '🚪 {usuario} dejó el grupo.',
  moneda: { icono: '🪙', singular: 'Ki', plural: 'Ki' },
  juegos: { topeDiario: 500, premioSemanal: [300, 150, 75], puntosMinimos: 3, rondasMax: 10 },
}

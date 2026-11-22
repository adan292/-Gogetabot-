import { OrbitxBot } from 'orbitx-bot';

// Inicializa el bot leyendo la clave desde las variables de entorno
const bot = new OrbitxBot(process.env.ORBITX_BOT_KEY, {
  owners: ['adanzx7'], // Reemplaza con tu @ de ORBITX
  prefixes: ['/', '!', '.'],
});

// Variables de estado para moderación
let modoAdmin = false;
let antienlaces = true;

// Sugerencias de comandos al escribir "/" en el chat
bot.setCommands([
  { command: 'menu', description: 'Abre el menú principal' },
  { command: 'ping', description: 'Comprueba si el bot responde' },
  { command: 'estado', description: 'Muestra el tiempo activo (solo owners)' },
  { command: 'modoadmin', description: 'Restringe el bot a admins en grupos' },
  { command: 'cerrargrupo', description: 'Cierra el chat del grupo' },
  { command: 'abrirgrupo', description: 'Abre el chat del grupo' },
  { command: 'kick', description: 'Expulsa a un usuario mencionado' },
]);

// --- MIDDLEWARES DE GRUPO ---

// 1. Modo Admin: ignora mensajes de miembros comunes si está activo
bot.use(async (ctx, next) => {
  if (modoAdmin && ctx.isGroup && !ctx.isAdmin) return;
  await next();
});

// 2. Antienlaces: borra links de usuarios que no sean admin (requiere que el bot sea admin)
bot.use(async (ctx, next) => {
  if (antienlaces && ctx.isGroup && !ctx.isAdmin && ctx.text && /https?:\/\//i.test(ctx.text)) {
    return ctx.delete();
  }
  await next();
});

// --- COMANDOS GENERALES ---

const enviarMenuPrincipal = (ctx, editar = false) => {
  const texto = '🤖 *Panel Principal*\nSelecciona una categoría para explorar:';
  const opciones = {
    buttons: [
      [
        OrbitxBot.button('🛠️ Moderación', 'menu_mod'),
        OrbitxBot.button('ℹ️ Información', 'menu_info'),
      ],
      [
        OrbitxBot.button('🌐 Web Oficial', { url: 'https://orbitxspace.com' }),
        OrbitxBot.button('📋 Copiar ID', { copy: String(ctx.from.id) }),
      ],
    ],
  };

  return editar ? ctx.edit(texto, opciones) : ctx.reply(texto, opciones);
};

bot.command(['menu', 'start', 'ayuda'], (ctx) => enviarMenuPrincipal(ctx, false));
bot.command('ping', (ctx) => ctx.reply('🏓 ¡Pong! El bot está en línea.'));

// --- ACCIONES DE BOTONES ---

bot.action('menu_principal', (ctx) => enviarMenuPrincipal(ctx, true));

bot.action('menu_mod', (ctx) =>
  ctx.edit(
    '🛡️ *Comandos de Grupo (Requieren Admin)*\n\n' +
      '• `/modoadmin` - Activa/desactiva respuestas solo para admins\n' +
      '• `/cerrargrupo` - Solo admins pueden escribir\n' +
      '• `/abrirgrupo` - Todos pueden escribir\n' +
      '• `/kick @usuario` - Expulsa a alguien del grupo',
    {
      buttons: [[OrbitxBot.button('⬅️ Volver', 'menu_principal')]],
    },
  ),
);

bot.action('menu_info', (ctx) =>
  ctx.edit(
    `👤 *Tu perfil*\nUsuario: ${ctx.from.handle || 'Sin handle'}\nID: ${ctx.from.id}\nRol actual: ${ctx.from.role || 'Privado'}`,
    {
      buttons: [[OrbitxBot.button('⬅️ Volver', 'menu_principal')]],
    },
  ),
);

// --- COMANDOS DE OWNER ---

bot.command('estado', async (ctx) => {
  if (!ctx.isOwner) return ctx.reply('⛔ Este comando es exclusivo para los dueños del bot.');
  const minutos = Math.round(process.uptime() / 60);
  await ctx.reply(`📊 *Estado del sistema*\nActivo desde hace: ${minutos} minuto(s).`);
});

// --- COMANDOS DE ADMINISTRACIÓN DE GRUPOS ---

bot.command('modoadmin', async (ctx) => {
  if (!ctx.isGroup) return ctx.reply('Este comando solo funciona en grupos.');
  if (!ctx.isAdmin) return ctx.reply('⛔ Solo los administradores pueden usar esto.');
  modoAdmin = !modoAdmin;
  await ctx.reply(modoAdmin ? '🔒 Modo admin activado.' : '🔓 Modo admin desactivado.');
});

bot.command('cerrargrupo', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return;
  await ctx.closeGroup();
  await ctx.reply('🔒 Grupo cerrado. Solo los administradores pueden enviar mensajes.');
});

bot.command('abrirgrupo', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return;
  await ctx.openGroup();
  await ctx.reply('🔓 Grupo abierto. Todos pueden participar.');
});

bot.command('kick', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return;
  const [usuarioId] = ctx.message.mentions || [];
  if (!usuarioId) return ctx.reply('Menciona al usuario que deseas expulsar. Ejemplo: `/kick @usuario`');
  await ctx.kick(usuarioId);
  await ctx.reply('👢 Usuario expulsado del grupo.');
});

// --- EVENTOS DE ENTRADA Y SALIDA ---

bot.on('join', (ctx) => ctx.reply('👋 ¡Bienvenido al grupo! Usa `/menu` para ver mis funciones.'));
bot.on('leave', (ctx) => ctx.reply('👋 Un miembro ha salido del grupo.'));

// Inicia el bot
bot.start();
console.log('Bot ORBITX iniciado correctamente...');

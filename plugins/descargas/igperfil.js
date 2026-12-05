// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarImagen } from './_medios.js'

const P = PLATAFORMAS.instagram

export default {
  nombres: ['igperfil', 'igstalk'],
  categoria: 'descargas',
  descripcion: 'datos públicos de un perfil de Instagram',
  uso: 'igperfil <usuario>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}igperfil usuario'),
    scraper: 'instagram',
    obtener: ({ igStalk }, usuario) => igStalk(usuario),
    enviar: async (m, r) => {
      const texto = ficha({
        plataforma: P,
        tipo: `perfil de @${r.username}`,
        titulo: r.fullName,
        detalles: [
          `👥 Seguidores ▸ ${r.followers}  ·  Siguiendo ▸ ${r.following}`,
          `🖼️ Publicaciones ▸ ${r.posts}`,
          [r.isVerified && '✅ Verificada', r.isPrivate && '🔒 Cuenta privada'].filter(Boolean).join('  ·  '),
          r.bio ? `📝 ${r.bio.slice(0, 200)}` : null,
          `🔗 ${r.url}`
        ]
      })
      if (!r.avatar) return m.reply(texto)
      return enviarImagen(m, r.avatar, texto).catch(() => m.reply(texto))
    }
  })
}

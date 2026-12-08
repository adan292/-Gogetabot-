import { downloadContentFromMessage } from '@whiskeysockets/baileys'
import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, usedPrefix, command }) => {
    // 1. Verificar si se responde a un mensaje o si el mensaje actual contiene el video
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''

    if (!/video/.test(mime)) {
        return m.reply(`🎥 *Responde a un video* con el comando *${usedPrefix + command}* para convertirlo en nota de video.`)
    }

    // Reacción de carga (opcional)
    await m.react('⏳')

    // Rutas temporales únicas para evitar conflictos si varios usuarios lo usan a la vez
    const tmpDir = './tmp'
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
    
    const id = Date.now()
    const inputPath = path.join(tmpDir, `in_${id}.mp4`)
    const outputPath = path.join(tmpDir, `out_${id}.mp4`)

    try {
        // 2. Descargar el video usando Baileys
        const videoMessage = q.msg || q
        const stream = await downloadContentFromMessage(videoMessage, 'video')
        let buffer = Buffer.from([])
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk])
        }
        fs.writeFileSync(inputPath, buffer)

        // 3. Procesar con FFmpeg: recorte cuadrado (1:1), 480x480 y límite de 60 segundos
        // Esto evita que la nota de video se vea estirada en WhatsApp
        const ffmpegCmd = `ffmpeg -i "${inputPath}" -t 60 -vf "crop='min(iw,ih)':'min(iw,ih)',scale=480:480" -c:v libx264 -preset fast -crf 28 -c:a aac -b:a 128k -y "${outputPath}"`

        await new Promise((resolve, reject) => {
            exec(ffmpegCmd, (err) => {
                if (err) reject(err)
                else resolve()
            })
        })

        // 4. Enviar como nota de video (ptv: true)
        await conn.sendMessage(m.chat, {
            video: fs.readFileSync(outputPath),
            ptv: true
        }, { quoted: m })

        await m.react('✅')

    } catch (e) {
        console.error('Error en comando pvt:', e)
        await m.react('❌')
        m.reply('❌ Ocurrió un error al procesar el video. Asegúrate de tener *ffmpeg* instalado y que el video no esté dañado.')
    } finally {
        // 5. Limpiar archivos temporales
        if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath)
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)
    }
}

handler.help = ['pvt', 'ptv']
handler.tags = ['tools']
handler.command = /^(pvt|ptv|notavideo)$/i

export default handler

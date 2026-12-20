import fs from "fs"
import path from "path"

// 👇 CONVERSOR DE LETRAS - cambia el estilo de todo el menú
const boldMap = { A:"𝐀",B:"𝐁",C:"𝐂",D:"𝐃",E:"𝐄",F:"𝐅",G:"𝐆",H:"𝐇",I:"𝐈",J:"𝐉",K:"𝐊",L:"𝐋",M:"𝐌",N:"𝐍",O:"𝐎",P:"𝐏",Q:"𝐐",R:"𝐑",S:"𝐒",T:"𝐓",U:"𝐔",V:"𝐕",W:"𝐖",X:"𝐗",Y:"𝐘",Z:"𝐙",a:"𝐚",b:"𝐛",c:"𝐜",d:"𝐝",e:"𝐞",f:"𝐟",g:"𝐠",h:"𝐡",i:"𝐢",j:"𝐣",k:"𝐤",l:"𝐥",m:"𝐦",n:"𝐧",o:"𝐨",p:"𝐩",q:"𝐪",r:"𝐫",s:"𝐬",t:"𝐭",u:"𝐮",v:"𝐯",w:"𝐰",x:"𝐱",y:"𝐲",z:"𝐳",0:"𝟎",1:"𝟏",2:"𝟐",3:"𝟑",4:"𝟒",5:"𝟓",6:"𝟔",7:"𝟕",8:"𝟖",9:"𝟗" }
const monoMap = { A:"𝙰",B:"𝙱",C:"𝙲",D:"𝙳",E:"𝙴",F:"𝙵",G:"𝙶",H:"𝙷",I:"𝙸",J:"𝙹",K:"𝙺",L:"𝙻",M:"𝙼",N:"𝙽",O:"𝙾",P:"𝙿",Q:"𝚀",R:"𝚁",S:"𝚂",T:"𝚃",U:"𝚄",V:"𝚅",W:"𝚆",X:"𝚇",Y:"𝚈",Z:"𝚉",a:"𝚊",b:"𝚋",c:"𝚌",d:"𝚍",e:"𝚎",f:"𝚏",g:"𝚐",h:"𝚑",i:"𝚒",j:"𝚓",k:"𝚔",l:"𝚕",m:"𝚖",n:"𝚗",o:"𝚘",p:"𝚙",q:"𝚚",r:"𝚛",s:"𝚜",t:"𝚝",u:"𝚞",v:"𝚟",w:"𝚠",x:"𝚡",y:"𝚢",z:"𝚣" }
const scriptMap = { A:"𝒜",B:"ℬ",C:"𝒞",D:"𝒟",E:"ℰ",F:"ℱ",G:"𝒢",H:"ℋ",I:"ℐ",J:"𝒥",K:"𝒦",L:"ℒ",M:"ℳ",N:"𝒩",O:"𝒪",P:"𝒫",Q:"𝒬",R:"ℛ",S:"𝒮",T:"𝒯",U:"𝒰",V:"𝒱",W:"𝒲",X:"𝒳",Y:"𝒴",Z:"𝒵",a:"𝒶",b:"𝒷",c:"𝒸",d:"𝒹",e:"ℯ",f:"𝒻",g:"ℊ",h:"𝒽",i:"𝒾",j:"𝒿",k:"𝓀",l:"𝓁",m:"𝓂",n:"𝓃",o:"ℴ",p:"𝓅",q:"𝓆",r:"𝓇",s:"𝓈",t:"𝓉",u:"𝓊",v:"𝓋",w:"𝓌",x:"𝓍",y:"𝓎",z:"𝓏" }

function toBold(t) { return t.split("").map(c => boldMap[c] || c).join("") }
function toMono(t) { return t.split("").map(c => monoMap[c] || c).join("") }
function toScript(t) { return t.split("").map(c => scriptMap[c] || c).join("") }

export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const CANAL = "https://whatsapp.com/channel/0029Vb7OVMwJf05bKntqZx1G"

    const hora = new Date().toLocaleTimeString("es-VE", { timeZone: "America/Caracas", hour: "2-digit", minute: "2-digit", hour12: true })
    const fecha = new Date().toLocaleDateString("es-VE", { timeZone: "America/Caracas", day: "2-digit", month: "long", year: "numeric" })
    const horaNum = parseInt(new Date().toLocaleString("es-VE", { timeZone: "America/Caracas", hour: "numeric", hour12: false }).split(",")[1] || "12")
    let saludo = "Buenas noches"
    if (horaNum >= 6 && horaNum < 12) saludo = "Buenos días"
    else if (horaNum >= 12 && horaNum < 19) saludo = "Buenas tardes"

    const totalCmds = new Set([...comandos.values()].map(c => c.name)).size

    const categorias = {}
    for (const cmd of comandos.values()) {
      if (!cmd || !cmd.name) continue
      const cat = (cmd.category || "otros").toLowerCase()
      if (!categorias[cat]) categorias[cat] = new Set()
      categorias[cat].add(cmd.name)
    }

    const iconos = {
      general: "🌐", ia: "🤖", subbot: "⚡", grupo: "👥",
      fun: "🎮", descargas: "📥", dl: "📥", admin: "🛡️", owner: "👑", otros: "✨"
    }
    const nombresBonitos = {
      general: "GENERAL", ia: "IA GOGETA", subbot: "SUB-BOTS", grupo: "GRUPO",
      fun: "DIVERSIÓN", descargas: "DESCARGAS", dl: "DESCARGAS",
      admin: "ADMINISTRACIÓN", owner: "DUEÑO", otros: "OTROS"
    }

    let lista = ""
    for (const cat of Object.keys(categorias)) {
      const icono = iconos[cat] || "✨"
      const titulo = toMono(nombresBonitos[cat] || cat.toUpperCase())
      const cmds = [...categorias[cat]]
      lista += "  " + icono + " ──〔 " + titulo + " 〕── " + icono + "\n"
      for (let i = 0; i < cmds.length; i += 2) {
        const izq = "  ✦ ." + cmds[i]
        const der = cmds[i + 1] ? "✦ ." + cmds[i + 1] : ""
        lista += izq.padEnd(20, " ") + der + "\n"
      }
      lista += "\n"
    }

    const texto =
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  ⚡  " + toBold("GOGETA BOT") + "  ⚡  │\n" +
      "│  🔵 " + toMono("SSJ BLUE MODE") + " 🔵  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n\n" +
      "  🌙 *" + toScript(saludo) + ", " + nombre + "*\n" +
      "  ━━━━━━━━━━━━━━━━━━━━\n" +
      "  🕒 *" + toBold("Hora:") + "* " + hora + "  🇻🇪\n" +
      "  📅 *" + toBold("Fecha:") + "* " + fecha + "\n" +
      "  🟢 *" + toBold("Estado:") + "* En línea\n" +
      "  📦 *" + toBold("Comandos:") + "* " + totalCmds + "  •  *" + toBold("Prefijo:") + "* [ . ]\n" +
      "  ━━━━━━━━━━━━━━━━━━━━\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  📢 " + toBold("CANAL OFICIAL") + "  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  🔔 *" + toScript("Síguenos para:") + "*\n" +
      "  ┊ 🆕 Nuevos comandos\n" +
      "  ┊ ⚡ Actualizaciones\n" +
      "  ┊ 🎁 Sorteos y eventos\n" +
      "  ┊\n" +
      "  👇 *" + toBold("ÚNETE AQUÍ") + "* 👇\n" +
      "  " + CANAL + "\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  📜 " + toBold("MENÚ PRINCIPAL") + "  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n\n" +
      lista +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  ⚡ " + toBold("SUB-BOTS") + "  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  🤖 *.serbot* + tu número\n" +
      "  🗑️ *.delsubbot* + número\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  🤖 " + toBold("IA GOGETA") + "  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  ✦ *.gogeta* + tu pregunta\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  👑 " + toBold("BY adánzx7") + " 👑  │\n" +
      "│  💥 " + toScript("Fusión Perfecta") + " 💥  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "📢 *" + toBold("CANAL:") + "* " + CANAL + "\n" +
      "━━━━━━━━━━━━━━━━━━━━━\n" +
      "🔥 *" + toScript("Dale con todo, guerrero") + "* 🔥"

    try {
      const rutaBanner = path.resolve("./media/banner.jpg")
      const rutaPing = path.resolve("./media/ping.jpg")
      let buffer = null
      if (fs.existsSync(rutaBanner)) buffer = fs.readFileSync(rutaBanner)
      else if (fs.existsSync(rutaPing)) buffer = fs.readFileSync(rutaPing)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", { headers: { "User-Agent": "Mozilla/5.0" } })
        buffer = Buffer.from(await res.arrayBuffer())
      }
      await sock.sendMessage(jid, { image: buffer, caption: texto }, { quoted: m })
    } catch (e) {
      console.log("Banner menu falló:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}
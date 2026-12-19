// ===== CONFIGURA AQUÍ TU API =====
const PROVEEDOR = "custom" // groq | gemini | openai | pollinations | custom
const API_KEY = "oxu_100tv28d06_nX9dOK5Cpg3GvLmsUWn9reZvbDn9rGrgHf8A5oGp"
const API_URL = "https://ctrl.orbitxspace.com" // SOLO si usas custom
const MODELO = "llama-3.3-70b-versatile" // SOLO si usas groq / openai / custom
// =================================

export default {
  name: "gogeta",
  category: "ia",
  alias: ["ia", "chat"],
  async execute(sock, m, { args }) {
    if (!args.length) return sock.sendMessage(m.key.remoteJid, { text: "Pregúntame algo: .gogeta ¿quién es el más fuerte?" }, { quoted: m })

    const pregunta = args.join(" ")
    await sock.sendMessage(m.key.remoteJid, { text: "⚡ Gogeta está pensando..." }, { quoted: m })

    try {
      let respuesta = ""
      const system = "Eres Gogeta de Dragon Ball, poderoso, confiado, gracioso, hablas como saiyajin, respuestas cortas, máximo 3 párrafos."

      if (PROVEEDOR === "groq") {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: MODELO,
            messages: [{ role: "system", content: system }, { role: "user", content: pregunta }]
          })
        })
        const data = await res.json()
        console.log("GROQ:", JSON.stringify(data).slice(0, 300))
        respuesta = data.choices?.[0]?.message?.content || ""

      } else if (PROVEEDOR === "gemini") {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: system + "\nPregunta: " + pregunta }] }] })
        })
        const data = await res.json()
        console.log("GEMINI:", JSON.stringify(data).slice(0, 300))
        respuesta = data.candidates?.[0]?.content?.parts?.[0]?.text || ""

      } else if (PROVEEDOR === "openai") {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: MODELO,
            messages: [{ role: "system", content: system }, { role: "user", content: pregunta }]
          })
        })
        const data = await res.json()
        respuesta = data.choices?.[0]?.message?.content || ""

      } else if (PROVEEDOR === "custom") {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: MODELO,
            messages: [{ role: "system", content: system }, { role: "user", content: pregunta }]
          })
        })
        const data = await res.json()
        console.log("CUSTOM:", JSON.stringify(data).slice(0, 500))
        respuesta = data.choices?.[0]?.message?.content || data.respuesta || data.text || data.reply || ""

      } else if (PROVEEDOR === "pollinations") {
        const prompt = system + " Pregunta: " + pregunta
        const res = await fetch("https://text.pollinations.ai/" + encodeURIComponent(prompt) + "?model=openai")
        respuesta = await res.text()
        if (respuesta.includes('"success":false')) respuesta = ""
      }

      if (!respuesta) {
        return sock.sendMessage(m.key.remoteJid, { text: "Revisa tu API_KEY / API_URL en el archivo, no me respondió la IA 😅" }, { quoted: m })
      }

      await sock.sendMessage(m.key.remoteJid, { text: `⚡ *GOGETA:*\n\n${respuesta}` }, { quoted: m })
    } catch (e) {
      console.log(e)
      await sock.sendMessage(m.key.remoteJid, { text: "Se me acabó el ki, intenta de nuevo 😅" }, { quoted: m })
    }
  }
}
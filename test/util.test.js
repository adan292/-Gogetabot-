// Zyrix Bot © Axelix09
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  azar, mezclar, entero, dormir, pedirJson, objetivo, usuario, identidad, mismo,
  cantidad, normalizar, fotoPerfil, vaciarFotos, candidatosFoto, FOTO_DEFECTO, tiempo, hoyLocal
} from '../src/util.js'

test('azar devuelve un elemento de la lista', () => {
  const lista = ['a', 'b', 'c']
  for (let i = 0; i < 50; i++) assert.ok(lista.includes(azar(lista)))
})

test('mezclar conserva todos los elementos y no toca la lista original', () => {
  const original = [1, 2, 3, 4, 5, 6, 7, 8]
  const mezclada = mezclar(original)
  assert.notEqual(mezclada, original)
  assert.deepEqual([...mezclada].sort((a, b) => a - b), original)
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6, 7, 8])
})

test('entero respeta los límites y los incluye', () => {
  const vistos = new Set()
  for (let i = 0; i < 300; i++) {
    const n = entero(3, 5)
    assert.ok(Number.isInteger(n))
    assert.ok(n >= 3 && n <= 5, `${n} fuera de rango`)
    vistos.add(n)
  }
  assert.deepEqual([...vistos].sort(), [3, 4, 5])
  assert.equal(entero(7, 7), 7)
})

test('dormir espera al menos el tiempo pedido', async () => {
  const inicio = Date.now()
  await dormir(30)
  assert.ok(Date.now() - inicio >= 25)
})

test('pedirJson devuelve el JSON y manda el user-agent del bot', async (t) => {
  const original = globalThis.fetch
  let visto
  globalThis.fetch = async (url, opciones) => {
    visto = { url, opciones }
    return { ok: true, status: 200, json: async () => ({ ok: 1 }) }
  }
  t.after(() => { globalThis.fetch = original })

  assert.deepEqual(await pedirJson('https://ejemplo.test/datos'), { ok: 1 })
  assert.equal(visto.url, 'https://ejemplo.test/datos')
  assert.equal(visto.opciones.headers['user-agent'], 'zyrix-bot')
  assert.ok(visto.opciones.signal instanceof AbortSignal)
})

test('pedirJson falla con el status cuando la respuesta no es 2xx', async (t) => {
  const original = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({}) })
  t.after(() => { globalThis.fetch = original })

  await assert.rejects(pedirJson('https://ejemplo.test/x'), /HTTP 503/)
})

test('pedirJson aborta cuando el servidor no contesta a tiempo', async (t) => {
  const original = globalThis.fetch
  globalThis.fetch = (_url, { signal }) => new Promise((_, rechazar) => {
    signal.addEventListener('abort', () => rechazar(new Error('abortado')))
  })
  t.after(() => { globalThis.fetch = original })

  await assert.rejects(pedirJson('https://ejemplo.test/lento', 10), /abortado/)
})

test('objetivo resuelve menciones, citas y números escritos', () => {
  assert.equal(objetivo({ mentions: ['111@s.whatsapp.net'] }), '111@s.whatsapp.net')
  assert.equal(objetivo({ mentions: [], quoted: { sender: '222@s.whatsapp.net' } }), '222@s.whatsapp.net')
  assert.equal(objetivo({ args: ['+54 9 11 2233-4455'] }), '5491122334455@s.whatsapp.net')
  assert.equal(objetivo({ args: ['1234'] }), null)
  assert.equal(objetivo({}), null)
})

test('usuario limpia el sufijo de dispositivo', () => {
  assert.equal(usuario('5491122334455@s.whatsapp.net'), '5491122334455')
  assert.equal(usuario('123:4@s.whatsapp.net'), '123')
  assert.equal(usuario(''), '')
  assert.equal(usuario(undefined), '')
})

test('identidad prefiere el jid de WhatsApp sobre el lid', () => {
  const sock = { getJidAliases: () => ['123@lid', '123@s.whatsapp.net'] }
  assert.equal(identidad(sock, '123@lid'), '123')
  const sinAlias = { getJidAliases: () => { throw new Error('no') } }
  assert.equal(identidad(sinAlias, '999:2@s.whatsapp.net'), '999')
})

test('mismo compara identidades y tolera datos faltantes', () => {
  const sock = { getJidAliases: (jid) => [jid] }
  assert.equal(mismo(sock, '1@s.whatsapp.net', '1:9@s.whatsapp.net'), true)
  assert.equal(mismo(sock, '1@s.whatsapp.net', '2@s.whatsapp.net'), false)
  assert.equal(mismo(sock, null, '2@s.whatsapp.net'), false)
  assert.equal(mismo(sock, '1@s.whatsapp.net', undefined), false)
})

test('cantidad interpreta todo, mitad, miles y límites', () => {
  assert.equal(cantidad('todo', 250), 250)
  assert.equal(cantidad('ALL', 250), 250)
  assert.equal(cantidad('mitad', 251), 125)
  assert.equal(cantidad('1.234', 5000), 1234)
  assert.equal(cantidad('1,234', 5000), 1234)
  assert.equal(cantidad('2,5', 10), 2)
  assert.equal(cantidad('7', 10), 7)
  assert.equal(cantidad('0', 10), 0)
  assert.equal(cantidad('-5', 10), 0)
  assert.equal(cantidad('nada', 10), 0)
  assert.equal(cantidad('', 10), 0)
  assert.equal(cantidad('todo'), 0)
})

test('normalizar quita acentos y mayúsculas', () => {
  assert.equal(normalizar('Canción ÑANDÚ'), 'cancion nandu')
  assert.equal(normalizar(''), '')
  assert.equal(normalizar(undefined), '')
})

test('tiempo convierte s, m, h y d', () => {
  assert.equal(tiempo('10s'), 10_000)
  assert.equal(tiempo('5m'), 300_000)
  assert.equal(tiempo('2h'), 7_200_000)
  assert.equal(tiempo('1d'), 86_400_000)
  assert.equal(tiempo('10S'), 10_000)
  assert.equal(tiempo(' 3m '), 180_000)
  assert.equal(tiempo('10x'), 0)
  assert.equal(tiempo(''), 0)
})

const rechazo = (code) => Object.assign(new Error(`query error ${code}`), { code })

test('fotoPerfil cae en la imagen por defecto', async () => {
  vaciarFotos()
  assert.equal(await fotoPerfil({ profilePictureUrl: async () => 'https://x.test/a.jpg' }, '1@s.whatsapp.net'), 'https://x.test/a.jpg')
  vaciarFotos()
  assert.equal(await fotoPerfil({ profilePictureUrl: async () => null }, '2@s.whatsapp.net'), FOTO_DEFECTO)
  vaciarFotos()
  assert.equal(await fotoPerfil({ profilePictureUrl: async () => { throw new Error('404') } }, '3@s.whatsapp.net'), FOTO_DEFECTO)
})

test('fotoPerfil prueba el número real cuando el LID no devuelve foto', async () => {
  vaciarFotos()
  const llamadas = []
  const sock = {
    profilePictureUrl: async (jid, tipo) => {
      llamadas.push(`${jid}:${tipo}`)
      if (jid === '5493770000000@s.whatsapp.net') return 'https://x.test/real.jpg'
      throw rechazo(404)
    }
  }
  const url = await fotoPerfil(sock, '99887766@lid', candidatosFoto({ lid: '99887766@lid', phoneNumber: '5493770000000' }))
  assert.equal(url, 'https://x.test/real.jpg')
  assert.ok(llamadas.includes('5493770000000@s.whatsapp.net:image'))
})

test('fotoPerfil limpia el dispositivo y no duplica consultas', async () => {
  vaciarFotos()
  const llamadas = []
  const sock = { profilePictureUrl: async (jid) => { llamadas.push(jid); return 'https://x.test/a.jpg' } }
  await fotoPerfil(sock, '549377111@s.whatsapp.net', ['549377111:7@s.whatsapp.net', '549377111@s.whatsapp.net@s.whatsapp.net'])
  assert.deepEqual(llamadas, ['549377111@s.whatsapp.net'])
})

test('fotoPerfil no guarda en caché un fallo temporal', async () => {
  vaciarFotos()
  let intentos = 0
  const sock = {
    profilePictureUrl: async () => {
      intentos++
      if (intentos <= 2) throw rechazo(429)
      return 'https://x.test/b.jpg'
    }
  }
  assert.equal(await fotoPerfil(sock, '549377222@s.whatsapp.net'), FOTO_DEFECTO)
  assert.equal(await fotoPerfil(sock, '549377222@s.whatsapp.net'), 'https://x.test/b.jpg')
})

test('fotoPerfil guarda en caché cuando confirma que no hay foto', async () => {
  vaciarFotos()
  let intentos = 0
  const sock = { profilePictureUrl: async () => { intentos++; throw rechazo(404) } }
  assert.equal(await fotoPerfil(sock, '549377333@s.whatsapp.net'), FOTO_DEFECTO)
  const tras = intentos
  assert.equal(await fotoPerfil(sock, '549377333@s.whatsapp.net'), FOTO_DEFECTO)
  assert.equal(intentos, tras)
})

test('fotoPerfil comparte caché entre el LID y el número', async () => {
  vaciarFotos()
  let intentos = 0
  const sock = { profilePictureUrl: async () => { intentos++; return 'https://x.test/c.jpg' } }
  await fotoPerfil(sock, '4455@lid', ['549377444@s.whatsapp.net'])
  const tras = intentos
  assert.equal(await fotoPerfil(sock, '549377444@s.whatsapp.net'), 'https://x.test/c.jpg')
  assert.equal(intentos, tras)
})

test('fotoPerfil pide la URL con query=url cuando el socket expone query', async () => {
  vaciarFotos()
  const nodos = []
  const sock = {
    query: async (nodo) => {
      nodos.push(nodo)
      const pedido = nodo.content[0].attrs
      return { tag: 'iq', attrs: {}, content: [{ tag: 'picture', attrs: pedido.query === 'url' ? { url: 'https://x.test/url.jpg' } : {}, content: new Uint8Array([1, 2]) }] }
    },
    profilePictureUrl: async () => undefined
  }
  assert.equal(await fotoPerfil(sock, '549377555@s.whatsapp.net'), 'https://x.test/url.jpg')
  assert.equal(nodos[0].attrs.target, '549377555@s.whatsapp.net')
  assert.equal(nodos[0].attrs.xmlns, 'w:profile:picture')
  assert.equal(nodos[0].content[0].attrs.query, 'url')
})

test('fotoPerfil usa profilePictureUrl si query no trae la URL', async () => {
  vaciarFotos()
  const sock = {
    query: async () => ({ tag: 'iq', attrs: {}, content: [{ tag: 'picture', attrs: {} }] }),
    profilePictureUrl: async () => 'https://x.test/respaldo.jpg'
  }
  assert.equal(await fotoPerfil(sock, '549377666@s.whatsapp.net'), 'https://x.test/respaldo.jpg')
})

test('hoyLocal usa la zona pedida y cae al ISO si es inválida', () => {
  assert.match(hoyLocal('America/Argentina/Buenos_Aires'), /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(hoyLocal('Zona/Inexistente'), new Date().toISOString().slice(0, 10))
})

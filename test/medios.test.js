// Zyrix Bot © Axelix09
import test from 'node:test'
import assert from 'node:assert/strict'
import { esUrlPublica, megas, mimeDe, descargarTmp, descargarBuffer } from '../plugins/descargas/_medios.js'

test('esUrlPublica acepta http y https públicos', () => {
  assert.equal(esUrlPublica('https://ejemplo.com/archivo.zip'), true)
  assert.equal(esUrlPublica('http://ejemplo.com/archivo.zip'), true)
  assert.equal(esUrlPublica('https://cdn.ejemplo.com/a/b/c.pdf?token=1'), true)
})

test('esUrlPublica rechaza protocolos que no son http(s)', () => {
  assert.equal(esUrlPublica('file:///etc/passwd'), false)
  assert.equal(esUrlPublica('ftp://ejemplo.com/a.zip'), false)
  assert.equal(esUrlPublica('javascript:alert(1)'), false)
  assert.equal(esUrlPublica('data:text/plain,hola'), false)
})

test('esUrlPublica rechaza textos que no son URL', () => {
  assert.equal(esUrlPublica(''), false)
  assert.equal(esUrlPublica('no es una url'), false)
  assert.equal(esUrlPublica(undefined), false)
  assert.equal(esUrlPublica(null), false)
})

test('esUrlPublica rechaza localhost y dominios internos', () => {
  assert.equal(esUrlPublica('http://localhost:3000/x'), false)
  assert.equal(esUrlPublica('http://LOCALHOST/x'), false)
  assert.equal(esUrlPublica('http://foo.local/x'), false)
  assert.equal(esUrlPublica('http://algo.internal/x'), false)
})

test('esUrlPublica rechaza rangos IPv4 privados y reservados', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '0.0.0.0', '169.254.169.254', '192.168.0.1', '172.16.5.4', '172.31.0.1']) {
    assert.equal(esUrlPublica(`http://${ip}/x`), false, ip)
  }
  assert.equal(esUrlPublica('http://user:clave@10.0.0.1/x'), false)
})

test('esUrlPublica acepta IPv4 públicas fuera de los rangos privados', () => {
  assert.equal(esUrlPublica('http://172.32.0.1/x'), true)
  assert.equal(esUrlPublica('http://8.8.8.8/x'), true)
})

test('esUrlPublica rechaza IPv6 locales y acepta IPv6 públicas', () => {
  assert.equal(esUrlPublica('http://[::1]/x'), false)
  assert.equal(esUrlPublica('http://[fd00::1]/x'), false)
  assert.equal(esUrlPublica('http://[fc00::1]/x'), false)
  assert.equal(esUrlPublica('http://[fe80::1]/x'), false)
  assert.equal(esUrlPublica('http://[2606:4700::1111]/x'), true)
})

test('megas convierte KB, MB y GB, y descarta textos sin medidas', () => {
  assert.equal(megas('100 MB'), 100)
  assert.equal(megas('1,5 GB'), 1536)
  assert.equal(megas('2gb'), 2048)
  assert.equal(megas('512 KB'), 0.5)
  assert.equal(megas('3.2MB'), 3.2)
  assert.equal(megas('sin datos'), null)
  assert.equal(megas(''), null)
  assert.equal(megas(undefined), null)
})

test('mimeDe resuelve extensiones conocidas y cae en octet-stream', () => {
  assert.equal(mimeDe('libro.PDF'), 'application/pdf')
  assert.equal(mimeDe('app.apk'), 'application/vnd.android.package-archive')
  assert.equal(mimeDe('cancion.mp3'), 'audio/mpeg')
  assert.equal(mimeDe('foto.jpg'), 'application/octet-stream')
  assert.equal(mimeDe('sin-extension'), 'application/octet-stream')
  assert.equal(mimeDe(undefined), 'application/octet-stream')
})

test('descargarTmp corta antes de pedir nada si la URL es privada', async () => {
  await assert.rejects(
    () => descargarTmp('http://127.0.0.1/secreto.zip', { maxMB: 5 }),
    /no es válida/
  )
  await assert.rejects(
    () => descargarTmp('file:///etc/passwd', { maxMB: 5 }),
    /no es válida/
  )
})

test('descargarBuffer también valida la URL antes de bajar', async () => {
  await assert.rejects(
    () => descargarBuffer('http://169.254.169.254/latest/meta-data/', { maxMB: 5, ext: 'txt' }),
    /no es válida/
  )
})

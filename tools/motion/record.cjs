// Rekam motion graphic (tools/motion/index.html) menjadi deretan PNG deterministik.
// Pakai Chrome DevTools Protocol: panggil window.seek(t) per frame, lalu screenshot.
const fs = require('fs')
const path = require('path')

const outDir = process.argv[2] || '/tmp/motion-frames'
const url =
  process.argv[3] || 'http://127.0.0.1:4180/tools/motion/index.html'
const port = +(process.argv[4] || 9222)
const fps = +(process.argv[5] || 30)

fs.mkdirSync(outDir, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const page = list.find((t) => t.type === 'page')
  if (!page) throw new Error('tidak ada target page di CDP')

  const ws = new WebSocket(page.webSocketDebuggerUrl)
  let id = 0
  const pending = new Map()
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id
      pending.set(i, { res, rej })
      ws.send(JSON.stringify({ id: i, method, params }))
    })
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result)
    }
  })
  await new Promise((r) => ws.addEventListener('open', r))

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send('Page.navigate', { url })

  // tunggu window.__ready (font selesai)
  let ready = false
  for (let i = 0; i < 80; i++) {
    const { result } = await send('Runtime.evaluate', {
      expression: 'window.__ready === true',
      returnByValue: true,
    })
    if (result && result.value) {
      ready = true
      break
    }
    await sleep(250)
  }
  if (!ready) throw new Error('window.__ready tidak pernah true')

  const { result: durRes } = await send('Runtime.evaluate', {
    expression: 'window.MOTION.duration',
    returnByValue: true,
  })
  const dur = durRes.value
  const total = Math.round((dur / 1000) * fps)

  await send('Runtime.evaluate', { expression: 'window.__preview = false' })
  await sleep(120)

  for (let i = 0; i < total; i++) {
    const t = (i / fps) * 1000
    await send('Runtime.evaluate', { expression: `window.seek(${t})` })
    const { data } = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(
      path.join(outDir, `f${String(i).padStart(4, '0')}.png`),
      Buffer.from(data, 'base64'),
    )
  }

  ws.close()
  console.log(`frames: ${total} -> ${outDir}`)
}

main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})

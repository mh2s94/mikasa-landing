// Rekam semua klip marquee (tools/marquee/index.html) jadi deretan PNG deterministik.
// Pakai Chrome DevTools Protocol: window.setClip(i) + window.seek(t) per frame.
const fs = require('fs')
const path = require('path')

const outDir = process.argv[2] || '/tmp/marquee-frames'
const url =
  process.argv[3] || 'http://127.0.0.1:4180/tools/marquee/index.html'
const port = +(process.argv[4] || 9333)
const fps = +(process.argv[5] || 24)
const clipStart = +(process.argv[6] || 0)
const clipCountArg = process.argv[7] ? +process.argv[7] : null

fs.mkdirSync(outDir, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const pad = (n, w) => String(n).padStart(w, '0')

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

  const evalValue = async (expression) => {
    const { result } = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
    })
    return result && result.value
  }

  await send('Page.navigate', { url })

  let ready = false
  for (let i = 0; i < 80; i++) {
    if (await evalValue('window.__ready === true')) {
      ready = true
      break
    }
    await sleep(250)
  }
  if (!ready) throw new Error('window.__ready tidak pernah true')

  const w = await evalValue('window.MOTION.width')
  const h = await evalValue('window.MOTION.height')
  const dur = await evalValue('window.MOTION.duration')
  const clipsTotal = await evalValue('window.MOTION.clips')
  const total = Math.round((dur / 1000) * fps)
  const clips =
    clipCountArg == null
      ? clipsTotal - clipStart
      : Math.min(clipCountArg, clipsTotal - clipStart)

  await send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 1,
    mobile: false,
  })

  for (let c = clipStart; c < clipStart + clips; c++) {
    const dir = path.join(outDir, `c${pad(c, 2)}`)
    fs.mkdirSync(dir, { recursive: true })
    await send('Runtime.evaluate', { expression: `window.setClip(${c})` })
    for (let i = 0; i < total; i++) {
      const t = (i / fps) * 1000
      await send('Runtime.evaluate', { expression: `window.seek(${t})` })
      const { data } = await send('Page.captureScreenshot', { format: 'png' })
      fs.writeFileSync(
        path.join(dir, `f${pad(i, 4)}.png`),
        Buffer.from(data, 'base64'),
      )
    }
    console.log(`clip ${c + 1}/${clipsTotal}: ${total} frame -> ${dir}`)
  }

  ws.close()
  console.log(`selesai: ${clips} klip (mulai ${clipStart}) x ${total} frame -> ${outDir}`)
}

main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})

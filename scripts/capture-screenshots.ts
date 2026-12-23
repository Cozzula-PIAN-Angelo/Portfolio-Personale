import { chromium } from 'playwright'

const DEMOS: { slug: string; url: string; wake?: string }[] = [
  { slug: 'celomanca', url: 'https://scintilla-fe.onrender.com', wake: 'https://scintilla-be.onrender.com/actuator/health' },
]

async function wakeUp(url: string) {
  const deadline = Date.now() + 5 * 60_000
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
      if (res.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 10_000))
  }
  throw new Error(`still asleep after 5 minutes: ${url}`)
}

const only = process.argv[2]
const browser = await chromium.launch({ channel: 'chrome' })

for (const demo of DEMOS.filter((d) => !only || only === d.slug)) {
  if (demo.wake) await wakeUp(demo.wake)
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(demo.url, { waitUntil: 'networkidle', timeout: 120_000 })
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `public/img/projects/${demo.slug}-1.jpg`, type: 'jpeg', quality: 80 })
  await page.close()
  console.log('captured', demo.slug)
}

if (!only || only === 'og') {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', locale: 'it-IT' })
  await ctx.addInitScript(() => localStorage.setItem('theme', 'night'))
  const page = await ctx.newPage()
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.documentElement.dataset.scene === 'on')
  await page.addStyleTag({ content: 'html { scrollbar-width: none }' })
  await page.waitForTimeout(800)
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 })
  console.log('captured og.jpg')
}

await browser.close()

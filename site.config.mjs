// The site kit's configuration (Orbcraft 0.17 ./site, command orbcraft-site): vercel.json, precompression, the
// .vercelignore and licensing checks, a local server that answers as vercel.json says, and the smoke test.
//   orbcraft-site vercel [--check] | precompress | check | serve | smoke [--shots dir]
import { PRECOMPRESS_DATA_EXTENSIONS, PRECOMPRESS_EXTENSIONS, defineSite } from '@dajiaohuang/orbcraft/site'

const pages = ['/realmspace', '/calendar', '/entries', '/entries/:id', '/search', '/about']

export default defineSite({
  routes: ['/', '/realmspace', '/calendar', '/entries', '/entries/waterdeep-city', '/search', '/about'],
  vercel: {
    buildCommand: 'bun run build && orbcraft-site precompress',
    // Hashed /assets (scripts, styles and the atlas .bin) immutable; /content keeps its names, so no-cache. The .bin
    // files go through the same Brotli copies as the scripts (the host compresses text types only).
    precompressed: ['/assets', { path: '/content', hashed: false }],
    extensions: [...PRECOMPRESS_EXTENSIONS, ...PRECOMPRESS_DATA_EXTENSIONS],
    data: [],
    spa: pages,
  },
  // The map page's first screen at Brotli as sent (orbcraft-site size): the shell and the map route's preloaded chunks,
  // with the atlas and the outline it fetches reported apart. Reported only: no size budget since orbcraft 0.25.0.
  firstScreen: { from: 'html', route: '/', data: [/\/assets\/.*\.bin$/, '/content/outline.json'] },
  // Measure each route; only the map receives canvas gestures.
  perf: {pages: ['/', '/realmspace', '/calendar', '/entries', '/entries/waterdeep-city', '/search?q=baldur', '/about'], runs: 3, preset: 'mobile', mark: null,
    interactions: {'/': {map: 'canvas', steps: [{kind: 'drag', by: {dx: 160, dy: 90}}, {kind: 'wheel', deltaY: -240}], settleMs: 300}}},
  smoke: {
    context: { locale: 'zh-CN' },
    routes: [
      { path: '/?focus=wd-castle', name: 'local-detail', mark: 'map-drawn', canvas: true, selector: '.map-card h2',
        act: async page => {
          const card = page.locator('.map-card')
          const canvas = page.locator('canvas')
          const box = await canvas.boundingBox()
          const panel = await card.boundingBox()
          if (box.width <= 600 && panel.y < box.y + box.height - 1) throw Error('Mobile card overlaps the map')
          const heading = await card.locator('h2').textContent()
          await card.getByRole('button', { name: '关闭' }).click()
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
          await page.waitForFunction(expected => document.querySelector('.map-card h2')?.textContent === expected, heading)
          const before = await canvas.evaluate(node => node.toDataURL())
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
          await page.mouse.down()
          await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2 + 15, { steps: 8 })
          await page.waitForTimeout(120)
          await page.mouse.up()
          await page.waitForFunction(previous => document.querySelector('canvas').toDataURL() !== previous, before)
        } },
      { path: '/', name: 'map', mark: 'map-drawn', canvas: true, act: async page => {
        const box = await page.locator('canvas').boundingBox()
        await page.mouse.click(box.x + box.width * 0.42, box.y + box.height * 0.45)
        await page.waitForSelector('.map-card h2', { timeout: 5000 })
        await page.selectOption('select', 'orthographic')
      } },
      { path: '/realmspace', selector: '.bodies li a' },
      { path: '/calendar', selector: '.chronicle li', act: async page => { await page.click('text=仲夏节') } },
      { path: '/entries', selector: '.list li' },
      { path: '/entries/waterdeep-city', name: 'entry', selector: ['.prose p', '.claim'] },
      { path: '/search?q=%E6%B7%B1%E6%B0%B4', name: 'search-zh', selector: '.list li a' },
      { path: '/search?q=baldur', name: 'search-en', selector: '.list li a' },
      { path: '/about', selector: 'h1' },
    ],
  },
})

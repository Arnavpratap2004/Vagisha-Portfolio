import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/')
const widths = [320, 390, 430, 768, 801, 1024, 1280, 1440, 1920]
const sections = ['home', 'about', 'work', 'experience', 'skills', 'education', 'contact']
const channel = process.env.PORTFOLIO_BROWSER_CHANNEL
const browser = await chromium.launch({ ...(channel && { channel }) })
const [layouts, windows, errors] = [[], [], []]

async function pageAt(width, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height: width <= 800 ? 844 : 1000 },
    reducedMotion: 'reduce',
    ...options,
  })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin !== url.origin) {
      errors.push(`Unexpected external request: ${route.request().url()}`)
      return route.abort()
    }
    return route.continue()
  })
  await page.goto(url.href)
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const styled = await page.evaluate(() => {
    const sheet = document.querySelector('link[rel="stylesheet"]')?.sheet
    return (
      !!sheet?.cssRules.length &&
      getComputedStyle(document.querySelector('.site-header')).position === 'sticky'
    )
  })
  assert.ok(styled, `The portfolio stylesheet must load at ${url.href}`)
  return page
}

async function hashIs(page, hash) {
  await page.waitForFunction((expected) => location.hash === expected, `#${hash}`)
}

function activeTicket(page) {
  return page.locator('.ticket:not([inert])')
}

async function storyIs(page, company, ticketHeight) {
  assert.equal(await activeTicket(page).count(), 1)
  assert.equal(await activeTicket(page).locator('.meta span').first().textContent(), company)
  if (ticketHeight) assert.equal((await activeTicket(page).boundingBox()).height, ticketHeight)
}

async function checkLayouts() {
  for (const width of widths) {
    const page = await pageAt(width)
    const layout = await page.evaluate((ids) => {
      const el = (s) => document.querySelector(s)
      const box = (s) => el(s).getBoundingClientRect()
      const height = (s) => Math.round(box(s).height)
      return {
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        padding: Math.round(box('.wrap').left),
        sectionHeights: Object.fromEntries(ids.map((id) => [id, height(`#${id}`)])),
        footerHeight: height('footer'),
        fontFaces: [...document.fonts].map((font) => [font.family, font.style, font.weight, font.status]),
        infoBeforePortrait: box('.covername').bottom < box('.heroart').top,
        artHasSideNotes: box('.scribble').left >= 0 && box('.kitnote').right < innerWidth,
        raysFit: box('.rays').right <= innerWidth,
        nameHeight: height('h1'),
        ctaFits: box('.intro .pill').left >= 0 && box('.intro .textlink').right <= innerWidth,
        footerFits: box('footer a:last-child').right <= innerWidth,
        experienceDownloadBelow: box('.experience > .textlink').top >= box('.route').bottom,
        aboutOrdering:
          box('.abouthead').bottom <= box('.photo').top && box('.photo').bottom <= box('.aboutcopy').top,
      }
    }, sections)
    assert.equal(layout.width, width)
    assert.equal(layout.scrollWidth, width, `horizontal overflow at ${width}px`)
    assert.equal(
      layout.fontFaces.length === 6 && layout.fontFaces.every((font) => font[3] === 'loaded'),
      true,
      `local fonts at ${width}px`,
    )
    assert.equal(layout.infoBeforePortrait, width <= 800, `hero layout at ${width}px`)
    assert.equal(layout.experienceDownloadBelow, width <= 800, `résumé link placement at ${width}px`)
    assert.equal(layout.aboutOrdering, width <= 800, `profile reading order at ${width}px`)
    assert.ok(
      layout.ctaFits && layout.footerFits && layout.raysFit && layout.artHasSideNotes,
      `art and controls fit at ${width}px`,
    )
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.getByRole('link', { name: 'See my role' }).count(), 1)
    assert.equal(await page.locator('details[open]').count(), 1)
    const height = (await activeTicket(page).boundingBox()).height
    await page.getByRole('button', { name: 'Next field note' }).click()
    await storyIs(page, 'Unicharm India', height)
    await page.close()
    layouts.push(layout)
    console.log(`Layout: ${width}px passed`)
  }
}

async function checkWindowFit() {
  const viewports = [
    [360, 640],
    [390, 667],
    [390, 844],
    [430, 740],
    [768, 844],
    [801, 600],
    [1024, 650],
    [1280, 720],
    [1366, 600],
    [1366, 768],
    [1440, 785],
    [1440, 900],
    [1536, 810],
    [1920, 768],
    [1920, 1080],
    [2560, 800],
  ]
  for (const [width, height] of viewports) {
    const phone = width <= 800
    const page = await pageAt(width, { viewport: { width, height }, isMobile: phone, hasTouch: phone })
    const label =
      width === 1366 && height === 768 ? 'desktop' : width === 390 && height === 844 ? 'mobile' : null
    const results = {}
    for (const id of sections) {
      const section = page.locator(`#${id}`)
      await section.evaluate((el) => el.scrollIntoView({ block: 'start' }))
      const bounds = await section.evaluate((el) => {
        const top = el.getBoundingClientRect().top
        const end = el.id === 'contact' ? document.querySelector('footer') : el
        return {
          header: document.querySelector('.site-header').getBoundingClientRect().bottom,
          top,
          bottom: end.getBoundingClientRect().bottom,
          contentWidth: el.querySelector('.wrap').getBoundingClientRect().width,
          windowWidth: document.documentElement.scrollWidth,
        }
      })
      assert.equal(bounds.windowWidth, width, `${width}×${height} page overflow`)
      const expectedWidth = phone
        ? Math.min(width * 0.88, 675)
        : width <= 1100
          ? width * 0.89
          : Math.min(width * 0.86, 1660)
      assert.ok(Math.abs(bounds.contentWidth - expectedWidth) < 1, `${width}×${height} ${id} content gutters`)
      assert.ok(bounds.top >= bounds.header - 1, `${width}×${height} header covers ${id}`)
      assert.ok(bounds.bottom <= height + 1, `${width}×${height} ${id} exceeds the window`)
      results[id] = Math.round(bounds.bottom - bounds.top)
      if (label) {
        for (const image of await section.locator('img').all()) await image.evaluate((el) => el.decode())
        if (id === 'work' || id === 'skills' || id === 'education') {
          await section.locator('.object[data-ready="true"]').first().waitFor({ state: 'attached' })
          await page.evaluate(async () => {
            const url = getComputedStyle(
              document.querySelector('.object[data-ready="true"]'),
            ).backgroundImage.slice(5, -2)
            const image = new Image()
            image.src = url
            await image.decode()
          })
        }
        const path =
          id === 'home'
            ? `verification/${label}-window.jpg`
            : `verification/sections/${label}/${id}-window.jpg`
        await page.screenshot({ path, type: 'jpeg', quality: 92, animations: 'disabled' })
      }
    }
    windows.push({ width, height, sections: results })
    await page.close()
    console.log(`Window fit: ${width}×${height} passed`)
  }
}

async function capture(label, width, deviceScaleFactor) {
  const phone = width <= 800
  const page = await pageAt(width, { deviceScaleFactor, isMobile: phone, hasTouch: phone })
  for (const id of sections) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    const lazyImage = page.locator(`#${id} img`)
    if (await lazyImage.count()) await lazyImage.evaluate((image) => image.decode())
  }
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.object')].every((el) => el.dataset.ready === 'true'),
  )
  await page.evaluate(async () => {
    const url = getComputedStyle(document.querySelector('.shop')).backgroundImage.slice(5, -2)
    const image = new Image()
    image.src = url
    await image.decode()
    window.scrollTo(0, 0)
  })
  const photo = { type: 'jpeg', quality: 92, animations: 'disabled' }
  await page.screenshot({ path: `verification/${label}-full.jpg`, fullPage: true, ...photo })
  for (const [index, id] of sections.entries()) {
    const path = `verification/sections/${label}/${index + 1}-${id}.jpg`
    if (id === 'contact') {
      const { top, height } = await page.locator('#contact').evaluate((el) => ({
        top: Math.floor(scrollY + el.getBoundingClientRect().top),
        height: document.documentElement.scrollHeight - Math.floor(scrollY + el.getBoundingClientRect().top),
      }))
      await page.screenshot({ path, fullPage: true, clip: { x: 0, y: top, width, height }, ...photo })
    } else {
      await page.locator(`#${id}`).screenshot({ path, ...photo })
    }
  }
  await page.getByRole('button', { name: 'Next field note' }).click()
  await page.mouse.move(0, 0)
  await page
    .locator('#work')
    .screenshot({ path: `verification/sections/${label}/3-work-unicharm.jpg`, ...photo })
  for (const summary of (await page.locator('details summary').all()).slice(1)) await summary.click()
  await page.mouse.move(0, 0)
  await page
    .locator('#experience')
    .screenshot({ path: `verification/sections/${label}/4-experience-expanded.jpg`, ...photo })
  if (phone) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await page.screenshot({ path: 'verification/sections/mobile/1-home-menu.jpg', ...photo })
  }
  await page.close()
  console.log(`Capture: ${label} full page and sections saved`)
}

async function checkDesktop() {
  const page = await pageAt(1440)
  const prev = page.getByRole('button', { name: 'Previous field note' })
  const next = page.getByRole('button', { name: 'Next field note' })
  const height = (await activeTicket(page).boundingBox()).height
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to profile')
  await page.keyboard.press('Enter')
  await hashIs(page, 'about')
  for (const label of ['About', 'Work', 'Experience', 'Skills', 'Education']) {
    await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click()
    await hashIs(page, label.toLowerCase())
  }
  await page.getByRole('link', { name: 'Let’s talk' }).click()
  await hashIs(page, 'contact')
  await page.getByRole('link', { name: 'Back to top' }).click()
  await hashIs(page, 'home')
  await page.getByRole('link', { name: 'Vagisha Pratap home' }).last().click()
  await hashIs(page, 'home')

  await storyIs(page, 'Reckitt', height)
  await prev.click()
  await storyIs(page, 'Unicharm India', height)
  await page.getByRole('link', { name: 'Explore my work' }).click()
  await hashIs(page, 'work')
  await storyIs(page, 'Reckitt', height)
  assert.match(await page.locator('#work [role="status"]').textContent(), /1 of 2: Reckitt/)
  await next.focus()
  await page.keyboard.press('ArrowRight')
  await storyIs(page, 'Unicharm India', height)
  assert.match(await page.locator('#work [role="status"]').textContent(), /2 of 2: Unicharm India/)
  await page.keyboard.press('ArrowLeft')
  await storyIs(page, 'Reckitt', height)
  await page.getByRole('link', { name: 'See my role' }).click()
  await hashIs(page, 'reckitt-role')
  assert.equal(await page.evaluate(() => document.activeElement.parentElement.id), 'reckitt-role')
  assert.equal(await page.locator('details[open]').count(), 2)
  assert.ok((await page.locator('#reckitt-role').boundingBox()).y >= 0)
  const third = page.locator('details summary').last()
  await third.focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('details[open]').count(), 3)
  assert.match(await page.locator('.placements').textContent(), /Green Décor.+NTPC.+Dainik Jagran/)
  await page.locator('#unicharm-role summary').click()
  await next.click()
  await page.getByRole('link', { name: 'See my role' }).click()
  await hashIs(page, 'unicharm-role')
  assert.equal(await page.evaluate(() => document.activeElement.parentElement.id), 'unicharm-role')
  assert.equal(await page.locator('details[open]').count(), 3)
  await third.click()
  assert.equal(await page.locator('details[open]').count(), 2)

  for (const name of ['Résumé', 'Download résumé']) {
    const link = page.getByRole('link', { name, exact: true })
    const destination = new URL(await link.getAttribute('href'), url)
    assert.equal(destination.href, new URL('Vagisha-Pratap-Resume.pdf', url).href)
    const response = await page.request.get(destination.href)
    assert.equal(response.ok(), true)
    assert.match(response.headers()['content-type'], /application\/pdf/)
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    assert.equal(download.suggestedFilename(), 'Vagisha-Pratap-Resume.pdf')
    assert.equal((await readFile(await download.path())).subarray(0, 5).toString(), '%PDF-')
  }

  assert.equal(
    await page.getByRole('link', { name: 'Email me' }).getAttribute('href'),
    'mailto:vagisha952@gmail.com',
  )
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copy email' }).click()
  await page.getByRole('button', { name: 'Copied!' }).waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'vagisha952@gmail.com')
  await page.getByRole('button', { name: 'Copy email' }).waitFor({ timeout: 2800 })
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: async () => {
        throw new DOMException('Denied', 'NotAllowedError')
      },
    }),
  )
  await page.getByRole('button', { name: 'Copy email' }).click()
  const manual = page.getByRole('textbox', { name: 'Select and copy email' })
  await manual.waitFor()
  assert.equal(
    await manual.evaluate(
      (input) =>
        document.activeElement === input &&
        input.selectionStart === 0 &&
        input.selectionEnd === input.value.length,
    ),
    true,
  )
  assert.equal(await page.getByRole('button', { name: 'Copied!' }).count(), 0)

  await page.goto(new URL('#reckitt-role', url).href)
  await page.reload()
  await page.locator('#reckitt-role[open]').waitFor()
  await page.goto(new URL('#education', url).href)
  await page.reload()
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector('#education').getBoundingClientRect().top -
          document.querySelector('.site-header').getBoundingClientRect().bottom,
      ) < 4,
  )
  await page.close()
  console.log('Desktop: keyboard, anchors, tickets, disclosures, résumé downloads and clipboard passed')
}

async function dragTouch(page, from, to) {
  const session = await page.context().newCDPSession(page)
  const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', [from])
  for (let n = 1; n <= 5; n++) {
    await send('touchMove', [
      { x: from.x + ((to.x - from.x) * n) / 5, y: from.y + ((to.y - from.y) * n) / 5 },
    ])
  }
  await send('touchEnd', [])
  await session.detach()
}

async function checkMobile() {
  const page = await pageAt(390, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const open = page.getByRole('button', { name: 'Open navigation' })
  const close = page.getByRole('button', { name: 'Close navigation' })
  await open.focus()
  await page.keyboard.press('Enter')
  await close.waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'About')
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid')
  await page.keyboard.press('Escape')
  await open.waitFor()
  assert.equal(await open.evaluate((button) => document.activeElement === button), true)
  assert.equal(await page.getByRole('navigation').isVisible(), false)

  await open.tap()
  await close.waitFor()
  await page.touchscreen.tap(180, 520)
  await open.waitFor()
  await open.tap()
  await page.locator('header .mark').tap()
  await open.waitFor()
  await open.tap()
  await page.getByRole('navigation').getByRole('link', { name: 'Work' }).tap()
  await hashIs(page, 'work')
  assert.equal(await page.getByRole('navigation').isVisible(), false)

  await storyIs(page, 'Reckitt')
  const stub = page.locator('.ticket:not([inert]) .stub')
  await stub.scrollIntoViewIfNeeded()
  const bounds = await stub.boundingBox()
  const y = Math.round(bounds.y + bounds.height / 2)
  await dragTouch(page, { x: 288, y }, { x: 130, y: y + 14 })
  await storyIs(page, 'Unicharm India')
  await dragTouch(page, { x: 165, y }, { x: 210, y: y + 3 })
  await storyIs(page, 'Unicharm India')
  const scrollBefore = await page.evaluate(() => scrollY)
  await dragTouch(page, { x: 165, y }, { x: 175, y: y - 145 })
  await page.waitForFunction((before) => window.scrollY > before, scrollBefore)
  await storyIs(page, 'Unicharm India')

  await page.close()
  console.log('Mobile: touch navigation, keyboard focus, swipe and vertical scroll passed')
}

async function checkMotion() {
  const page = await pageAt(1440, { reducedMotion: 'no-preference' })
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('.repeat').style.transform === 'translateX(-90px)')
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('.repeat').style.transform === 'translateX(-190px)')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.repeat')).transform === 'none')
  await page.close()
  console.log('Motion: scroll rate, distance cap and reduced-motion preference passed')
}

try {
  await mkdir('verification/sections', { recursive: true })
  await checkLayouts()
  await checkWindowFit()
  await capture('desktop', 1440, 1.5)
  await capture('mobile', 390, 2)
  await checkDesktop()
  await checkMobile()
  await checkMotion()
  assert.deepEqual(errors, [], 'browser errors, failed responses or external requests')
  await writeFile(
    'verification/layouts.json',
    JSON.stringify({ browser: browser.version(), basePath: url.pathname, layouts, windows }, null, 2) + '\n',
  )
  console.log('Verification passed.')
} finally {
  await browser.close()
}

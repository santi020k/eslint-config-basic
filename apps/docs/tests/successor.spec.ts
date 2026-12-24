import path from 'node:path'

import { expect, test } from '@playwright/test'

import { pawlUrl } from '../../../scripts/successor.mjs'

import { getDocUrls } from './helpers/docs.js'

const moveRoute = '/guide/move-to-pawl/'
const documentation = path.resolve('src/content/docs')

// Archives and the error page keep readers for years, so they carry the notice too.
const routes = [
  ...getDocUrls(documentation),
  ...['v1', 'v2'].flatMap(version => getDocUrls(path.join(documentation, version)).map(route => `/${version}${route}`)),
  '/404.html'
].filter(route => route !== moveRoute)

test('every page says the package is in maintenance mode and links to the move guide', async ({ page, request }) => {
  expect(routes.length).toBeGreaterThan(100)

  await page.goto('/')

  for (const route of routes) {
    const response = await request.get(route)

    const notices = await page.evaluate(html => {
      const document = new DOMParser().parseFromString(html, 'text/html')

      return Array.from(document.querySelectorAll('main [aria-label="Project status"]'), notice => ({
        href: notice.querySelector('a')?.getAttribute('href'),
        text: notice.textContent
      }))
    }, await response.text())

    expect(notices, route).toHaveLength(1)

    expect(notices[0]?.text, route).toContain('maintenance mode')

    expect(notices[0]?.href, route).toBe(moveRoute)
  }
})

test('the move guide links to Pawl and leads the documentation navigation', async ({ page }) => {
  await page.goto(moveRoute)

  await expect(page.getByRole('region', { name: 'Project status' }).getByRole('link'))
    .toHaveAttribute('href', pawlUrl)

  await expect(page.locator('.sidebar-content a').first()).toContainText('Move to Pawl')

  await expect(page.locator('.sidebar-content a[aria-current="page"]:visible')).toHaveCount(1)
})

for (const width of [320, 390, 768, 1440]) {
  test(`${width}px notice stays readable and its action is easy to tap`, async ({ page }) => {
    await page.setViewportSize({ height: 800, width })

    await page.goto('/guide/configuration/')

    const notice = page.getByRole('region', { name: 'Project status' })
    const action = notice.getByRole('link', { name: 'Move to Pawl' })

    await expect(notice).toBeInViewport()

    await expect(action).toBeInViewport()

    const bounds = await action.boundingBox()

    expect(bounds?.height).toBeGreaterThanOrEqual(width < 800 ? 44 : 36)

    const sidewaysScroll = await page.evaluate(() => {
      const { clientWidth, scrollWidth } = document.documentElement

      return scrollWidth - clientWidth
    })

    expect(sidewaysScroll).toBe(0)

    await action.press('Enter')

    await expect(page).toHaveURL(moveRoute)

    await expect(page.getByRole('heading', { level: 1, name: 'Move to Pawl' })).toBeVisible()
  })
}

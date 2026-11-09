import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Page, test } from '@playwright/test'

import { getDocUrls } from './helpers/docs.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const docsDir = path.resolve(__dirname, '../src/content/docs')
const urls = getDocUrls(docsDir).sort()

const auditLayout = async (page: Page) => page.evaluate(() => {
  const codeTabs = [...document.querySelectorAll<HTMLElement>('[data-ui-tabs]')]
    .map(root => ({
      selectedTabs: root.querySelectorAll('[role="tab"][aria-selected="true"]').length,
      visiblePanels: [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
        .filter(panel => !panel.hidden)
        .length
    }))

  return {
    codeTabs,
    documentWidth: document.documentElement.scrollWidth,
    headingCount: document.querySelectorAll('main h1').length,
    viewportWidth: document.documentElement.clientWidth
  }
})

test.describe('Responsive page health', () => {
  for (const url of urls) {
    test(`page ${url} stays within its viewport`, async ({ page }) => {
      const consoleErrors: string[] = []

      page.on('console', message => {
        if (message.type() === 'error') consoleErrors.push(message.text())
      })

      await page.setViewportSize({ height: 800, width: 1280 })

      const response = await page.goto(url)

      expect(response?.status()).toBeLessThan(400)

      for (const viewport of [
        { height: 800, width: 1280 },
        { height: 844, width: 390 }
      ]) {
        await page.setViewportSize(viewport)

        const layout = await auditLayout(page)

        expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth)

        expect(layout.headingCount).toBe(1)

        for (const tabs of layout.codeTabs) {
          expect(tabs.selectedTabs).toBe(1)

          expect(tabs.visiblePanels).toBe(1)
        }
      }

      expect(consoleErrors).toEqual([])
    })
  }

  test('homepage Lumen primitives retain their intended visual roles', async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 })

    await page.goto('/')

    const badge = page.locator('.s2k-quickstart .ui-badge')
    const badgeParent = badge.locator('..')
    const visibleCode = page.locator('.s2k-quickstart [role="tabpanel"]:not([hidden]) code')

    await expect(badge).toBeVisible()

    expect((await badge.boundingBox())?.width).toBeLessThan((await badgeParent.boundingBox())?.width ?? 0)

    await expect(visibleCode).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')

    await expect(visibleCode).toHaveCSS('border-top-width', '0px')
  })

  test('mobile documentation tables scroll without producing oversized rows', async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 })

    await page.goto('/guide/installation/')

    const tables = await page.locator('table').evaluateAll(elements => elements.map(element => {
      const table = element as HTMLTableElement

      return {
        clientWidth: table.clientWidth,
        maximumRowHeight: Math.max(...[...table.rows].map(row => row.getBoundingClientRect().height)),
        scrollWidth: table.scrollWidth
      }
    }))

    expect(tables.length).toBeGreaterThan(0)

    for (const table of tables) {
      expect(table.clientWidth).toBeLessThanOrEqual(358)

      expect(table.maximumRowHeight).toBeLessThan(250)

      expect(table.scrollWidth).toBeGreaterThanOrEqual(table.clientWidth)
    }
  })

  test('CodeTabs keep their compact Lumen layout inside Starlight content', async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 })

    await page.goto('/frameworks/react/')

    const codeTabs = page.locator('.ui-code-tabs').first()
    const visiblePanel = codeTabs.locator('[role="tabpanel"]:not([hidden])')
    const copyButton = visiblePanel.getByRole('button', { name: 'Copy code to clipboard' })

    await expect(codeTabs).toHaveClass(/not-content/)

    expect((await codeTabs.boundingBox())?.height).toBeLessThan(130)

    await expect(visiblePanel.locator('pre')).toHaveCSS('margin-top', '0px')

    expect(await copyButton.boundingBox()).toMatchObject({ height: 44, width: 44 })

    await expect(copyButton.locator('.ui-code__copy-icon')).toBeVisible()

    await expect(copyButton.locator('.ui-code__check-icon')).toBeHidden()
  })

  test('config builder uses Lumen primitives and responds to its article width', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1440 })

    await page.goto('/guide/config-builder/')

    const desktop = await page.evaluate(() => {
      const requireElement = (selector: string): HTMLElement => {
        const element = document.querySelector<HTMLElement>(selector)

        if (!element) throw new Error(`Missing config builder element: ${selector}`)

        return element
      }

      const builder = requireElement('[data-config-builder]')
      const checkGrid = requireElement('.s2k-check-grid')
      const compactOption = requireElement('.s2k-check-option--compact')
      const controls = requireElement('.s2k-builder-controls')
      const output = requireElement('.s2k-builder-output')
      const outputTitle = requireElement('.s2k-output-heading h2')

      return {
        builderWidth: builder.getBoundingClientRect().width,
        callouts: builder.querySelectorAll('.ui-callout').length,
        cards: builder.querySelectorAll('.ui-card').length,
        checkGridGap: Number.parseFloat(getComputedStyle(checkGrid).rowGap),
        codeBlocks: builder.querySelectorAll('.ui-code--block').length,
        compactOptionMarginTop: getComputedStyle(compactOption).marginTop,
        controlsWidth: controls.getBoundingClientRect().width,
        isNotContent: builder.classList.contains('not-content'),
        outputTitleHeight: outputTitle.getBoundingClientRect().height,
        outputWidth: output.getBoundingClientRect().width,
        rightSidebar: document.querySelectorAll('.right-sidebar').length
      }
    })

    expect(desktop.builderWidth).toBeGreaterThanOrEqual(960)

    expect(desktop.controlsWidth).toBeGreaterThanOrEqual(500)

    expect(desktop.isNotContent).toBe(true)

    expect(desktop.checkGridGap).toBeLessThan(12)

    expect(desktop.compactOptionMarginTop).toBe('0px')

    expect(desktop.outputWidth).toBeGreaterThanOrEqual(350)

    expect(desktop.outputTitleHeight).toBeLessThan(30)

    expect(desktop.rightSidebar).toBe(0)

    expect(desktop.callouts).toBe(1)

    expect(desktop.cards).toBe(4)

    expect(desktop.codeBlocks).toBe(2)

    await page.setViewportSize({ height: 844, width: 390 })

    const mobile = await page.evaluate(() => {
      const builder = document.querySelector<HTMLElement>('.s2k-builder-layout')
      const checkGrid = document.querySelector<HTMLElement>('.s2k-check-grid')

      return {
        builderColumns: builder ? getComputedStyle(builder).gridTemplateColumns.split(' ').length : 0,
        checkColumns: checkGrid ? getComputedStyle(checkGrid).gridTemplateColumns.split(' ').length : 0,
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth
      }
    })

    expect(mobile.builderColumns).toBe(1)

    expect(mobile.checkColumns).toBe(2)

    expect(mobile.documentWidth).toBeLessThanOrEqual(mobile.viewportWidth)
  })
})

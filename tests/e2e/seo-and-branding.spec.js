import { expect, test } from '@playwright/test'

const breakpoints = [
    { name: 'mobile', width: 390, height: 844, isMobileLayout: true },
    { name: 'tablet', width: 768, height: 1024, isMobileLayout: true },
    { name: 'desktop', width: 1280, height: 800, isMobileLayout: false }
]

test.describe('Branding and SEO', () => {
    for (const bp of breakpoints) {
        test(`renders custom BrandLogo cleanly on ${bp.name}`, async ({ page }) => {
            await page.setViewportSize({ width: bp.width, height: bp.height })
            await page.goto('/tools/json-formatter')

            const logoSelector = bp.isMobileLayout
                ? '.mobile-header-brand svg.brand-logo'
                : '.desktop-sidebar .sidebar-brand svg.brand-logo'

            const logo = page.locator(logoSelector)
            await expect(logo).toBeVisible()

            const box = await logo.boundingBox()
            expect(box).not.toBeNull()
            expect(box.width).toBeGreaterThanOrEqual(18)
            expect(box.height).toBeGreaterThanOrEqual(18)

            if (bp.isMobileLayout) {
                await page.getByRole('button', { name: 'Open navigation' }).click()
                await expect(
                    page.locator('.mobile-sidebar .sidebar-brand svg.brand-logo')
                ).toBeVisible()
            }

            const overflow = await page.evaluate(() => ({
                scrollWidth: document.documentElement.scrollWidth,
                clientWidth: document.documentElement.clientWidth
            }))
            expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
        })
    }

    test('updates title, meta description, canonical, and social tags per tool route', async ({
        page
    }) => {
        await page.goto('/tools/json-formatter')

        await expect(page).toHaveTitle(/JSON Formatter.*Useful Tools/)

        const jsonMeta = await page.evaluate(() => ({
            lang: document.documentElement.lang,
            description: document
                .querySelector('meta[name="description"]')
                ?.getAttribute('content'),
            canonical: document
                .querySelector('link[rel="canonical"]')
                ?.getAttribute('href'),
            ogTitle: document
                .querySelector('meta[property="og:title"]')
                ?.getAttribute('content'),
            ogDescription: document
                .querySelector('meta[property="og:description"]')
                ?.getAttribute('content'),
            ogUrl: document
                .querySelector('meta[property="og:url"]')
                ?.getAttribute('content'),
            ogImage: document
                .querySelector('meta[property="og:image"]')
                ?.getAttribute('content'),
            twitterCard: document
                .querySelector('meta[name="twitter:card"]')
                ?.getAttribute('content'),
            twitterTitle: document
                .querySelector('meta[name="twitter:title"]')
                ?.getAttribute('content')
        }))

        expect(jsonMeta.lang).toBe('en')
        expect(jsonMeta.description).toMatch(/JSON/i)
        expect(jsonMeta.description).toMatch(/offline/i)
        expect(jsonMeta.description.length).toBeGreaterThanOrEqual(110)
        expect(jsonMeta.description.length).toBeLessThanOrEqual(170)
        expect(jsonMeta.canonical).toMatch(/\/tools\/json-formatter$/)
        expect(jsonMeta.ogTitle).toMatch(/JSON Formatter.*Useful Tools/)
        expect(jsonMeta.ogDescription).toBe(jsonMeta.description)
        expect(jsonMeta.ogUrl).toMatch(/\/tools\/json-formatter$/)
        expect(jsonMeta.ogImage).toMatch(/\/og-image\.png$/)
        expect(jsonMeta.twitterCard).toBe('summary_large_image')
        expect(jsonMeta.twitterTitle).toBe(jsonMeta.ogTitle)

        await page.getByRole('link', { name: 'JWT Decoder' }).click()
        await expect(page).toHaveURL(/\/tools\/jwt-decoder$/)
        await expect(page).toHaveTitle(/JWT Decoder.*Useful Tools/)

        const jwtMeta = await page.evaluate(() => ({
            description: document
                .querySelector('meta[name="description"]')
                ?.getAttribute('content'),
            canonical: document
                .querySelector('link[rel="canonical"]')
                ?.getAttribute('href'),
            ogTitle: document
                .querySelector('meta[property="og:title"]')
                ?.getAttribute('content')
        }))

        expect(jwtMeta.description).toMatch(/JWT/i)
        expect(jwtMeta.description).not.toBe(jsonMeta.description)
        expect(jwtMeta.canonical).toMatch(/\/tools\/jwt-decoder$/)
        expect(jwtMeta.ogTitle).toMatch(/JWT Decoder.*Useful Tools/)
    })

    test('renders valid tool JSON-LD structured data and a single visible h1', async ({
        page
    }) => {
        await page.goto('/tools/mermaid-preview')

        await expect(page.locator('h1')).toHaveCount(1)
        await expect(page.locator('h1')).toHaveText('Mermaid Preview')

        const jsonLdRaw = await page
            .locator('script[type="application/ld+json"]#page-jsonld')
            .textContent()

        expect(jsonLdRaw).toBeTruthy()
        const jsonLd = JSON.parse(jsonLdRaw)
        const graph = Array.isArray(jsonLd['@graph']) ? jsonLd['@graph'] : [jsonLd]
        const appNode = graph.find(
            (node) =>
                node['@type'] === 'SoftwareApplication' ||
                node['@type'] === 'WebApplication'
        )
        const breadcrumbNode = graph.find(
            (node) => node['@type'] === 'BreadcrumbList'
        )

        expect(appNode).toBeTruthy()
        expect(appNode.name).toMatch(/Mermaid Preview/)
        expect(appNode.url).toMatch(/\/tools\/mermaid-preview$/)
        expect(appNode.offers?.price).toBe('0')
        expect(breadcrumbNode?.itemListElement?.length).toBeGreaterThanOrEqual(2)
    })

    test('serves brand icon and Open Graph image assets', async ({ page, request }) => {
        await page.goto('/tools/json-formatter')

        const headAssets = await page.evaluate(() => ({
            svgIcon: document
                .querySelector('link[rel="icon"][type="image/svg+xml"]')
                ?.getAttribute('href'),
            appleTouch: document
                .querySelector('link[rel="apple-touch-icon"]')
                ?.getAttribute('href')
        }))

        expect(headAssets.svgIcon).toBe('/favicon.svg')
        expect(headAssets.appleTouch).toBe('/apple-touch-icon.png')

        const assetPaths = [
            '/favicon.svg',
            '/favicon.ico',
            '/apple-touch-icon.png',
            '/logo192.png',
            '/logo512.png',
            '/logo512-maskable.png',
            '/og-image.png'
        ]

        for (const assetPath of assetPaths) {
            const response = await request.get(assetPath)
            expect(response.status(), `Expected 200 for ${assetPath}`).toBe(200)
        }
    })

    test('handles trailing-slash tool routes cleanly and normalizes canonical URL', async ({
        page
    }) => {
        await page.goto('/tools/json-formatter/')

        await expect(page.locator('h1')).toHaveText('JSON Formatter')
        await expect(page).toHaveTitle(/JSON Formatter.*Useful Tools/)

        const canonical = await page
            .locator('link[rel="canonical"]')
            .getAttribute('href')
        expect(canonical).toMatch(/\/tools\/json-formatter$/)
    })

    test('uses https://tools.sonpt.dev in robots.txt and static head defaults', async ({
        request
    }) => {
        const robotsResponse = await request.get('/robots.txt')
        expect(robotsResponse.status()).toBe(200)
        const robotsText = await robotsResponse.text()
        expect(robotsText).toContain('Sitemap: https://tools.sonpt.dev/sitemap.xml')
    })
})

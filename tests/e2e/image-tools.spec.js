import { expect, test } from '@playwright/test'
import { makePngBuffer, pngDataUrl } from './image-fixtures.js'

const breakpoints = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 800 }
]

const imageRoutes = [
    { path: '/tools/image-converter', heading: 'Image Converter' },
    { path: '/tools/image-resizer', heading: 'Image Resizer' },
    { path: '/tools/image-base64', heading: 'Image Base64' }
]

async function expectNoHorizontalOverflow(page) {
    const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
    }))

    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
}

async function uploadTestImage(page, name = 'sample.png') {
    const input = page.locator('input[type="file"]')
    await expect(input).toHaveCount(1)
    await input.setInputFiles({
        name,
        mimeType: 'image/png',
        buffer: makePngBuffer(8, 6)
    })
}

test('shows the image tool group in sidebar navigation', async ({ page }) => {
    await page.goto('/tools/image-converter')

    const sidebar = page.locator('.app-sidebar')
    await expect(sidebar.getByRole('heading', { name: 'Image', exact: true })).toBeVisible()
    await expect(sidebar.getByRole('link', { name: /Image Converter/ })).toBeVisible()
    await expect(sidebar.getByRole('link', { name: /Image Resizer/ })).toBeVisible()
    await expect(sidebar.getByRole('link', { name: /Image Base64/ })).toBeVisible()
})

test('converts an uploaded PNG to JPEG and downloads the file', async ({ page }) => {
    await page.goto('/tools/image-converter')

    await expect(page.getByRole('heading', { name: 'Image Converter' })).toBeVisible()

    await uploadTestImage(page)
    await expect(page.getByRole('img', { name: 'Source preview' })).toBeVisible()
    await expect(page.locator('.image-source-panel')).toContainText('8 × 6 px')

    const toolbar = page.getByRole('toolbar', { name: 'Input options' })
    await toolbar.getByText('JPEG', { exact: true }).click()
    await page.getByRole('button', { name: 'Convert Image' }).click()

    const resultPreview = page.getByRole('img', { name: 'Converted preview' })
    await expect(resultPreview).toBeVisible()

    const result = page.locator('.image-result-panel')
    await expect(result).toContainText('JPEG')
    await expect(result).toContainText('8 × 6 px')
    await expect(result).toContainText('Original')
    await expect(resultPreview).toHaveAttribute('src', /^blob:/)

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download' }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toBe('sample-converted.jpg')
})

test('resizes with aspect ratio lock and exact dimensions', async ({ page }) => {
    await page.goto('/tools/image-resizer')

    await expect(page.getByRole('heading', { name: 'Image Resizer' })).toBeVisible()

    await uploadTestImage(page)

    const width = page.getByLabel('Width')
    const height = page.getByLabel('Height')

    await expect(width).toHaveValue('8')
    await expect(height).toHaveValue('6')

    await width.fill('12')
    await expect(height).toHaveValue('9')

    await page.getByLabel('Lock aspect ratio').uncheck()
    await height.fill('10')

    await page.getByRole('button', { name: 'Resize Image' }).click()

    const preview = page.getByRole('img', { name: 'Resized preview' })
    await expect(preview).toBeVisible()

    const dimensions = await preview.evaluate((image) => ({
        width: image.naturalWidth,
        height: image.naturalHeight
    }))

    expect(dimensions).toEqual({ width: 12, height: 10 })
    await expect(page.locator('.image-result-panel')).toContainText('12 × 10 px')
})

test('encodes an image to Base64 and decodes it back to an image', async ({ page }) => {
    await page.goto('/tools/image-base64')

    await expect(page.getByRole('heading', { name: 'Image Base64' })).toBeVisible()

    await uploadTestImage(page)
    await page.getByRole('button', { name: 'Encode Base64' }).click()

    await expect(page.locator('.fo-output')).toContainText('data:image/png;base64,')

    const toolbar = page.getByRole('toolbar', { name: 'Input options' })
    await toolbar.getByText('Base64 to Image').click()

    await page.locator('textarea').fill(pngDataUrl(8, 6))
    await page.getByRole('button', { name: 'Decode Base64' }).click()

    const preview = page.getByRole('img', { name: 'Decoded preview' })
    await expect(preview).toBeVisible()

    const dimensions = await preview.evaluate((image) => ({
        width: image.naturalWidth,
        height: image.naturalHeight
    }))

    expect(dimensions).toEqual({ width: 8, height: 6 })
    await expect(page.locator('.image-result-panel')).toContainText('8 × 6 px')
})

test('shows a readable error for invalid Base64 image data', async ({ page }) => {
    await page.goto('/tools/image-base64')

    await page.getByRole('toolbar', { name: 'Input options' }).getByText('Base64 to Image').click()
    await page.locator('textarea').fill('not-an-image-data-url')
    await page.getByRole('button', { name: 'Decode Base64' }).click()

    await expect(page.locator('.image-error')).toContainText('data:image/')
})

for (const viewport of breakpoints) {
    test(`image tools have no horizontal overflow on ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })

        for (const route of imageRoutes) {
            await page.goto(route.path)

            await expect(page.getByRole('heading', { name: route.heading })).toBeVisible()
            await expect(page.locator('.split-workspace')).toBeVisible()
            await expectNoHorizontalOverflow(page)
        }
    })
}

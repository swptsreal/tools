import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('exports the Markdown preview as a PDF', async ({ page }) => {
    await page.goto('/tools/markdown-preview')

    await page
        .locator('textarea')
        .fill('# PDF Export\n\nThis document should download as a PDF.')

    await expect(page.locator('.markdown-preview h1')).toContainText('PDF Export')

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'PDF' }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toBe('markdown-preview.pdf')

    const path = await download.path()
    const buffer = await readFile(path)

    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-')
    expect(buffer.length).toBeGreaterThan(1000)
})

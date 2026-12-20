import { expect, test } from '@playwright/test'

async function formatNestedJson(page) {
    await page.goto('/tools/json-formatter')
    await page.locator('textarea').fill('{"a":{"b":1},"c":2}')
    await page.getByRole('button', { name: 'Format' }).click()
    await expect(page.locator('.fo-output')).toBeVisible()
}

test('formatter output copies code without line numbers or fold arrows', async ({
    page,
    context
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await formatNestedJson(page)

    await page.evaluate(() => {
        const output = document.querySelector('.fo-output')
        const range = document.createRange()
        range.selectNodeContents(output)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
    })

    await page.keyboard.press('Control+c')
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())

    expect(clipboard.replace(/\r\n/g, '\n')).toBe(
        '{\n    "a": {\n        "b": 1\n    },\n    "c": 2\n}'
    )
})

test('formatter output keeps original line numbers after collapsing a block', async ({
    page
}) => {
    await formatNestedJson(page)

    await expect(page.locator('.fo-line')).toHaveCount(6)
    await page.locator('.fo-fold-toggle').first().click()
    await expect(page.locator('.fo-line.fo-folded')).toHaveCount(4)

    const visibleNumbers = await page
        .locator('.fo-line:not(.fo-folded)')
        .evaluateAll((nodes) =>
            nodes.map((node) =>
                getComputedStyle(node, '::before').content.replace(/^"|"$/g, '')
            )
        )

    expect(visibleNumbers).toEqual(['1', '6'])
})

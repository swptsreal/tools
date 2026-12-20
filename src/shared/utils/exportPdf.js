const A4_WIDTH = 595.28
const A4_HEIGHT = 841.89
const PAGE_MARGIN = 40
const CONTENT_WIDTH = A4_WIDTH - PAGE_MARGIN * 2
const TEXT_STYLE = { fontSize: 10.5, lineHeight: 1.35, color: '#1f2937' }
const SVG_STYLE_PROPERTIES = [
    'fill',
    'fill-opacity',
    'stroke',
    'stroke-width',
    'stroke-opacity',
    'stroke-dasharray',
    'stroke-linecap',
    'stroke-linejoin',
    'opacity',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'text-anchor',
    'dominant-baseline',
    'alignment-baseline',
    'letter-spacing',
    'color'
]

let pdfMakePromise = null

async function getPdfMake() {
    if (!pdfMakePromise) {
        pdfMakePromise = (async () => {
            const [pdfMakeModule, vfsModule] = await Promise.all([
                import('pdfmake/build/pdfmake.js'),
                import('pdfmake/build/vfs_fonts.js')
            ])
            const pdfMake = pdfMakeModule.default || pdfMakeModule
            const vfs = vfsModule.default || vfsModule

            pdfMake.addVirtualFileSystem(vfs)
            return pdfMake
        })()
    }

    return pdfMakePromise
}

function isTextNode(node) {
    return node.nodeType === Node.TEXT_NODE
}

function isElement(node) {
    return node.nodeType === Node.ELEMENT_NODE
}

function tagOf(node) {
    return node.tagName.toLowerCase()
}

function normalizeText(text) {
    return text.replace(/\s+/g, ' ')
}

function inlineNodes(parent, style = {}) {
    const output = []

    parent.childNodes.forEach((node) => {
        if (isTextNode(node)) {
            const text = normalizeText(node.nodeValue)

            if (text) output.push({ text, ...style })
            return
        }

        if (!isElement(node)) return

        const tag = tagOf(node)

        if (tag === 'br') {
            output.push({ text: '\n', ...style })
            return
        }

        if (tag === 'strong' || tag === 'b') {
            output.push(...inlineNodes(node, { ...style, bold: true }))
            return
        }

        if (tag === 'em' || tag === 'i') {
            output.push(...inlineNodes(node, { ...style, italics: true }))
            return
        }

        if (tag === 'del' || tag === 's') {
            output.push(
                ...inlineNodes(node, { ...style, decoration: 'lineThrough' })
            )
            return
        }

        if (tag === 'u') {
            output.push(
                ...inlineNodes(node, { ...style, decoration: 'underline' })
            )
            return
        }

        if (tag === 'code') {
            output.push({
                text: node.textContent,
                ...style,
                background: '#f1f5f9',
                color: '#b91c1c',
                fontSize: 9
            })
            return
        }

        if (tag === 'a') {
            const href = node.getAttribute('href') || undefined

            output.push(
                ...inlineNodes(node, {
                    ...style,
                    color: '#2563eb',
                    decoration: 'underline',
                    link: href
                })
            )
            return
        }

        if (tag === 'img') {
            const alt = node.getAttribute('alt')

            if (alt) output.push({ text: alt, ...style, color: '#64748b' })
            return
        }

        if (tag === 'input' || tag === 'button' || tag === 'script') return

        output.push(...inlineNodes(node, style))
    })

    return output
}

function svgToString(svg) {
    const clone = svg.cloneNode(true)
    const originals = [svg, ...svg.querySelectorAll('*')]
    const clones = [clone, ...clone.querySelectorAll('*')]

    originals.forEach((original, index) => {
        const computed = getComputedStyle(original)
        const target = clones[index]

        SVG_STYLE_PROPERTIES.forEach((property) => {
            const value = computed.getPropertyValue(property)

            if (value) target.style.setProperty(property, value)
        })
    })

    clone.querySelectorAll('style').forEach((style) => style.remove())

    const viewBox = (clone.getAttribute('viewBox') || '')
        .split(/[\s,]+/)
        .map(Number)

    if (viewBox.length === 4 && viewBox.every(Number.isFinite)) {
        clone.setAttribute('width', String(viewBox[2]))
        clone.setAttribute('height', String(viewBox[3]))
    }

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    return new XMLSerializer().serializeToString(clone)
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(blob)
    })
}

async function imageToDataUrl(src) {
    if (src.startsWith('data:')) return src

    const response = await fetch(src)

    if (!response.ok) throw new Error(`Could not load image: ${src}`)

    return blobToDataUrl(await response.blob())
}

async function listNode(list, context) {
    const tag = tagOf(list)
    const items = []

    for (const item of list.children) {
        if (tagOf(item) !== 'li') continue

        const inline = []
        const nested = []

        for (const child of item.childNodes) {
            if (isTextNode(child)) {
                const text = normalizeText(child.nodeValue)

                if (text.trim()) inline.push({ text, ...TEXT_STYLE })
            } else if (isElement(child)) {
                const childTag = tagOf(child)

                if (childTag === 'ul' || childTag === 'ol') {
                    nested.push(await listNode(child, context))
                } else if (childTag === 'p') {
                    inline.push(...inlineNodes(child))
                } else {
                    inline.push(...inlineNodes(child))
                }
            }
        }

        const itemContent = []

        if (inline.length) itemContent.push({ text: inline })
        itemContent.push(...nested)

        if (itemContent.length === 1) items.push(itemContent[0])
        else if (itemContent.length > 1) items.push(itemContent)
    }

    return {
        [tag]: items,
        margin: [0, 0, 0, 6],
        markerColor: '#475569'
    }
}

async function tableNode(table) {
    const rows = []
    let columns = 0

    table.querySelectorAll('tr').forEach((row) => {
        const cells = []

        for (const cell of row.children) {
            const cellTag = tagOf(cell)

            if (cellTag !== 'td' && cellTag !== 'th') continue

            const content = inlineNodes(cell)
            cells.push({
                text: content.length ? content : '',
                bold: cellTag === 'th' || undefined
            })
        }

        columns = Math.max(columns, cells.length)

        if (cells.length) rows.push(cells)
    })

    if (!rows.length) return null

    return {
        table: {
            headerRows: table.querySelector('thead') ? 1 : 0,
            widths: Array(columns).fill('*'),
            body: rows
        },
        layout: {
            hLineWidth: (index, node) =>
                index === 0 || index === node.table.body.length ? 1 : 0.5,
            vLineWidth: () => 0,
            hLineColor: () => '#e2e8f0',
            paddingLeft: () => 5,
            paddingRight: () => 5,
            paddingTop: () => 4,
            paddingBottom: () => 4,
            fillColor: (rowIndex) =>
                rowIndex === 0 && table.querySelector('thead')
                    ? '#f1f5f9'
                    : null
        },
        margin: [0, 2, 0, 9]
    }
}

async function imageNode(image) {
    const src = image.getAttribute('src')
    const alt = image.getAttribute('alt') || ''

    if (!src) return alt ? { text: alt } : null

    try {
        return {
            image: await imageToDataUrl(src),
            fit: [CONTENT_WIDTH, 380],
            alignment: 'center',
            margin: [0, 4, 0, 8]
        }
    } catch {
        return alt
            ? { text: `[Image: ${alt}]`, color: '#64748b' }
            : null
    }
}

async function elementToNode(element, context) {
    const tag = tagOf(element)

    if (tag === 'script' || tag === 'style' || tag === 'button') return null

    if (/^h[1-6]$/.test(tag)) {
        const level = Number(tag[1])
        const content = inlineNodes(element)

        if (!content.length) return null

        return {
            text: content,
            fontSize: [22, 18, 15, 13, 12, 11][level - 1],
            bold: true,
            color: '#111827',
            lineHeight: 1.2,
            margin: [0, level === 1 ? 0 : 12, 0, 6]
        }
    }

    if (tag === 'p') {
        const content = inlineNodes(element)

        return content.length
            ? { text: content, ...TEXT_STYLE, margin: [0, 0, 0, 7] }
            : null
    }

    if (tag === 'ul' || tag === 'ol') return listNode(element, context)

    if (tag === 'blockquote') {
        const body = await blockNodes(element, context)

        if (!body.length) return null

        return {
            table: {
                widths: ['*'],
                body: [
                    [
                        {
                            stack: body,
                            fillColor: '#f8fafc'
                        }
                    ]
                ]
            },
            layout: {
                hLineWidth: () => 0,
                vLineWidth: (index) => (index === 0 ? 3 : 0),
                vLineColor: () => '#cbd5e1',
                paddingLeft: () => 10,
                paddingRight: () => 10,
                paddingTop: () => 6,
                paddingBottom: () => 6
            },
            margin: [0, 0, 0, 8]
        }
    }

    if (tag === 'pre') {
        const diagram = element.querySelector('.mermaid-diagram')

        if (diagram) return elementToNode(diagram, context)

        const code = element.textContent.replace(/\n$/, '')

        if (!code) return null

        return {
            table: {
                widths: ['*'],
                body: [
                    [
                        {
                            text: code,
                            fillColor: '#f3f4f6',
                            preserveLeadingSpaces: true,
                            fontSize: 9,
                            lineHeight: 1.25,
                            color: '#1f2937'
                        }
                    ]
                ]
            },
            layout: {
                hLineWidth: () => 0,
                vLineWidth: () => 0,
                paddingLeft: () => 10,
                paddingRight: () => 10,
                paddingTop: () => 8,
                paddingBottom: () => 8
            },
            margin: [0, 2, 0, 9]
        }
    }

    if (tag === 'table') return tableNode(element)

    if (tag === 'hr') {
        return {
            canvas: [
                {
                    type: 'line',
                    x1: 0,
                    y1: 0,
                    x2: CONTENT_WIDTH,
                    y2: 0,
                    lineWidth: 1,
                    lineColor: '#e2e8f0'
                }
            ],
            margin: [0, 8, 0, 12]
        }
    }

    if (tag === 'img') return imageNode(element)

    if (
        tag === 'div' &&
        element.classList.contains('mermaid-diagram')
    ) {
        const svg = element.querySelector('svg')

        if (!svg) return null

        return {
            svg: svgToString(svg),
            fit: [CONTENT_WIDTH, 500],
            alignment: 'center',
            margin: [0, 4, 0, 10]
        }
    }

    if (element.classList.contains('markdown-error')) {
        return {
            text: element.textContent,
            color: '#991b1b',
            background: '#fef2f2',
            fontSize: 9.5,
            margin: [0, 4, 0, 8]
        }
    }

    const children = await blockNodes(element, context)
    return children.length ? children : null
}

async function blockNodes(parent, context) {
    const output = []

    for (const node of parent.childNodes) {
        if (isTextNode(node)) {
            const text = normalizeText(node.nodeValue).trim()

            if (text) output.push({ text, ...TEXT_STYLE })
            continue
        }

        if (!isElement(node)) continue

        const converted = await elementToNode(node, context)

        if (!converted) continue

        if (Array.isArray(converted)) output.push(...converted)
        else output.push(converted)
    }

    return output
}

export async function exportMarkdownPdf(
    element,
    { filename = 'markdown-preview.pdf' } = {}
) {
    if (!element) throw new Error('Nothing to export.')

    const content = await blockNodes(element, { textStyle: TEXT_STYLE })

    if (!content.length) {
        throw new Error('The preview is still rendering. Please try again.')
    }

    const pdfMake = await getPdfMake()

    await pdfMake
        .createPdf({
            pageSize: 'A4',
            pageMargins: [PAGE_MARGIN, PAGE_MARGIN, PAGE_MARGIN, PAGE_MARGIN + 4],
            defaultStyle: { font: 'Roboto', ...TEXT_STYLE },
            info: { title: 'Markdown Preview', creator: 'Useful Tools' },
            content
        })
        .download(filename)
}

export async function exportMermaidPdf(
    element,
    { filename = 'mermaid-diagram.pdf' } = {}
) {
    if (!element) throw new Error('Nothing to export.')

    const svg =
        tagOf(element) === 'svg' ? element : element.querySelector('svg')

    if (!svg) throw new Error('The diagram is still rendering.')

    const pdfMake = await getPdfMake()

    await pdfMake
        .createPdf({
            pageSize: 'A4',
            pageOrientation: 'landscape',
            pageMargins: [24, 24, 24, 24],
            defaultStyle: { font: 'Roboto', fontSize: 10 },
            info: { title: 'Mermaid Diagram', creator: 'Useful Tools' },
            content: [
                {
                    svg: svgToString(svg),
                    fit: [A4_HEIGHT - 48, A4_WIDTH - 48],
                    alignment: 'center'
                }
            ]
        })
        .download(filename)
}

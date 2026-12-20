import fs from 'node:fs'
import path from 'node:path'
import {
    DEFAULT_SITE_URL,
    OG_IMAGE_ALT,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    SITE_NAME,
    buildPageMeta,
    normalizeSiteUrl
} from '../src/shared/seo/siteConfig.js'
import { toolSeoList } from '../src/tools/seoMetadata.js'

const distDir = path.resolve('dist')
const indexHtmlPath = path.join(distDir, 'index.html')

if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Expected built HTML at ${indexHtmlPath}`)
}

const resolvedSiteUrl =
    normalizeSiteUrl(
        process.env.VITE_SITE_URL ||
            process.env.URL ||
            process.env.CF_PAGES_URL ||
            process.env.VERCEL_URL
    ) || DEFAULT_SITE_URL

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function replaceMetaContent(html, attrName, attrValue, content) {
    const escaped = escapeHtml(content)
    const pattern = new RegExp(
        `<meta\\s+[^>]*${attrName}="${attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`,
        'i'
    )
    const tag = `<meta ${attrName}="${attrValue}" content="${escaped}" />`
    if (pattern.test(html)) {
        return html.replace(pattern, tag)
    }
    return html.replace('</head>', `    ${tag}\n  </head>`)
}

function replaceCanonical(html, href) {
    const escaped = escapeHtml(href)
    const pattern = /<link\s+[^>]*rel="canonical"[^>]*>/i
    const tag = `<link rel="canonical" href="${escaped}" />`
    if (pattern.test(html)) {
        return html.replace(pattern, tag)
    }
    return html.replace('</head>', `    ${tag}\n  </head>`)
}

function replaceJsonLd(html, data) {
    const serialized = JSON.stringify(data).replace(/</g, '\\u003c')
    const pattern =
        /<script\s+type="application\/ld\+json"\s+id="page-jsonld">[\s\S]*?<\/script>/i
    const tag = `<script type="application/ld+json" id="page-jsonld">${serialized}</script>`
    if (pattern.test(html)) {
        return html.replace(pattern, tag)
    }
    return html.replace('</head>', `    ${tag}\n  </head>`)
}

function injectNoscript(html, noscriptInnerHtml) {
    const cleaned = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, '')
    return cleaned.replace(
        '<div id="root"></div>',
        `<div id="root"></div>\n    <noscript>${noscriptInnerHtml}</noscript>`
    )
}

function applyMetaToHtml(baseHtml, meta, noscriptHtml) {
    let html = baseHtml.replace(
        /<title>[\s\S]*?<\/title>/i,
        `<title>${escapeHtml(meta.title)}</title>`
    )
    html = replaceMetaContent(html, 'name', 'description', meta.description)
    html = replaceMetaContent(html, 'name', 'keywords', meta.keywords)
    html = replaceCanonical(html, meta.canonical)
    html = replaceMetaContent(html, 'property', 'og:title', meta.title)
    html = replaceMetaContent(html, 'property', 'og:description', meta.description)
    html = replaceMetaContent(html, 'property', 'og:url', meta.ogUrl)
    html = replaceMetaContent(html, 'property', 'og:image', meta.ogImage)
    html = replaceMetaContent(html, 'property', 'og:image:width', OG_IMAGE_WIDTH)
    html = replaceMetaContent(html, 'property', 'og:image:height', OG_IMAGE_HEIGHT)
    html = replaceMetaContent(html, 'property', 'og:image:alt', OG_IMAGE_ALT)
    html = replaceMetaContent(html, 'name', 'twitter:title', meta.title)
    html = replaceMetaContent(html, 'name', 'twitter:description', meta.description)
    html = replaceMetaContent(html, 'name', 'twitter:image', meta.ogImage)
    html = replaceMetaContent(html, 'name', 'twitter:image:alt', OG_IMAGE_ALT)
    html = replaceJsonLd(html, meta.jsonLd)
    html = injectNoscript(html, noscriptHtml)
    return html
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8')

// 1. Update root index.html with resolved site URL and noscript tool directory
const homeMeta = buildPageMeta(null, resolvedSiteUrl, toolSeoList)
const homeLinks = toolSeoList
    .map(
        (tool) =>
            `<li><a href="/tools/${escapeHtml(tool.id)}">${escapeHtml(tool.name)}</a> — ${escapeHtml(tool.description)}</li>`
    )
    .join('')
const homeNoscript = `<main><h1>${escapeHtml(SITE_NAME)}</h1><p>${escapeHtml(homeMeta.description)}</p><ul>${homeLinks}</ul></main>`
fs.writeFileSync(indexHtmlPath, applyMetaToHtml(baseHtml, homeMeta, homeNoscript), 'utf8')

// 2. Generate pre-rendered meta HTML for every tool route
for (const tool of toolSeoList) {
    const toolMeta = buildPageMeta(tool, resolvedSiteUrl, toolSeoList)
    const toolNoscript = `<main><h1>${escapeHtml(tool.name)}</h1><p>${escapeHtml(tool.seoDescription)}</p><p>Enable JavaScript to use ${escapeHtml(tool.name)} offline in ${escapeHtml(SITE_NAME)}.</p></main>`
    const toolDir = path.join(distDir, 'tools', tool.id)
    fs.mkdirSync(toolDir, { recursive: true })
    fs.writeFileSync(
        path.join(toolDir, 'index.html'),
        applyMetaToHtml(baseHtml, toolMeta, toolNoscript),
        'utf8'
    )
}

// 3. Generate sitemap.xml
const today = new Date().toISOString().slice(0, 10)
const sitemapUrls = [
    { loc: `${resolvedSiteUrl}/`, priority: '1.0', changefreq: 'weekly' },
    ...toolSeoList.map((tool) => ({
        loc: `${resolvedSiteUrl}/tools/${tool.id}`,
        priority: '0.8',
        changefreq: 'monthly'
    }))
]

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
    .map(
        (entry) => `  <url>
    <loc>${escapeHtml(entry.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n')}
</urlset>
`
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8')

// 4. Generate robots.txt pointing to resolved sitemap
const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${resolvedSiteUrl}/sitemap.xml\n`
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8')

console.log(
    `SEO build complete for ${resolvedSiteUrl}: ${toolSeoList.length} pre-rendered tool routes + sitemap.xml + robots.txt.`
)

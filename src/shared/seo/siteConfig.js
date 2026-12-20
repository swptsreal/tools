export const SITE_NAME = 'Useful Tools'
export const SITE_SHORT_NAME = 'Useful Tools'
export const SITE_TAGLINE = 'Free Offline Developer & Web Utilities'
export const SITE_LANG = 'en'
export const SITE_LOCALE = 'en_US'
export const DEFAULT_SITE_URL = 'https://useful-tools.app'
export const OG_IMAGE_PATH = '/og-image.png'
export const OG_IMAGE_WIDTH = '1200'
export const OG_IMAGE_HEIGHT = '630'
export const OG_IMAGE_ALT =
    'Useful Tools — 37+ Free Offline Developer and Web Utilities'

export const DEFAULT_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`
export const DEFAULT_DESCRIPTION =
    '37+ free offline web tools for developers and daily tasks: JSON/SQL formatters, Mermaid & Markdown preview, Base64/JWT, regex, and image tools. 100% local.'

export const DEFAULT_KEYWORDS = [
    'offline developer tools',
    'web utilities',
    'json formatter offline',
    'mermaid preview',
    'markdown preview',
    'jwt decoder',
    'base64 encoder decoder',
    'image converter offline',
    'regex tester'
]

export function normalizeSiteUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') {
        return ''
    }

    const trimmed = rawUrl.trim().replace(/\/+$/, '')
    if (!trimmed) {
        return ''
    }

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed
    }

    return `https://${trimmed}`
}

export function buildSiteJsonLd(origin, tools = []) {
    const baseUrl = normalizeSiteUrl(origin) || DEFAULT_SITE_URL
    return {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        url: `${baseUrl}/`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript. Works offline as a PWA.',
        isAccessibleForFree: true,
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
        },
        featureList: tools.map((tool) => tool.name)
    }
}

export function buildToolJsonLd(tool, origin) {
    const baseUrl = normalizeSiteUrl(origin) || DEFAULT_SITE_URL
    const toolUrl = `${baseUrl}/tools/${tool.id}`

    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'SoftwareApplication',
                name: `${tool.name} — ${SITE_NAME}`,
                description: tool.seoDescription,
                url: toolUrl,
                applicationCategory: 'DeveloperApplication',
                applicationSubCategory: tool.group,
                operatingSystem: 'Any',
                isAccessibleForFree: true,
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD'
                }
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: SITE_NAME,
                        item: `${baseUrl}/`
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: tool.name,
                        item: toolUrl
                    }
                ]
            }
        ]
    }
}

export function buildPageMeta(tool, origin, allTools = []) {
    const baseUrl = normalizeSiteUrl(origin) || DEFAULT_SITE_URL
    const ogImage = `${baseUrl}${OG_IMAGE_PATH}`

    if (!tool) {
        return {
            title: DEFAULT_TITLE,
            description: DEFAULT_DESCRIPTION,
            keywords: DEFAULT_KEYWORDS.join(', '),
            canonical: `${baseUrl}/`,
            ogUrl: `${baseUrl}/`,
            ogImage,
            jsonLd: buildSiteJsonLd(baseUrl, allTools)
        }
    }

    const toolUrl = `${baseUrl}/tools/${tool.id}`
    return {
        title: tool.seoTitle || `${tool.name} — ${SITE_NAME}`,
        description: tool.seoDescription || tool.description || DEFAULT_DESCRIPTION,
        keywords: (tool.keywords || DEFAULT_KEYWORDS).join(', '),
        canonical: toolUrl,
        ogUrl: toolUrl,
        ogImage,
        jsonLd: buildToolJsonLd(tool, baseUrl)
    }
}

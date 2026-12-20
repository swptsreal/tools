import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import {
    DEFAULT_SITE_URL,
    OG_IMAGE_ALT,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    SITE_LANG,
    SITE_LOCALE,
    SITE_NAME,
    buildPageMeta,
    normalizeSiteUrl
} from '../seo/siteConfig.js'
import { toolSeoById, toolSeoList } from '../../tools/seoMetadata.js'

function upsertMeta(selector, attributes) {
    let element = document.head.querySelector(selector)
    if (!element) {
        element = document.createElement('meta')
        document.head.appendChild(element)
    }

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value)
    }
}

function upsertLink(selector, attributes) {
    let element = document.head.querySelector(selector)
    if (!element) {
        element = document.createElement('link')
        document.head.appendChild(element)
    }

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value)
    }
}

function upsertJsonLd(data) {
    let script = document.head.querySelector(
        'script[type="application/ld+json"]#page-jsonld'
    )
    if (!script) {
        script = document.createElement('script')
        script.type = 'application/ld+json'
        script.id = 'page-jsonld'
        document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(data)
}

export function usePageMeta() {
    const { pathname } = useLocation()

    useEffect(() => {
        const normalizedPath = pathname.replace(/\/+$/, '') || '/'
        const match = normalizedPath.match(/^\/tools\/([^/]+)$/)
        const tool = match ? toolSeoById[match[1]] : null
        const configuredOrigin = normalizeSiteUrl(import.meta.env.VITE_SITE_URL)
        const isLocalHost =
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1'
        const origin =
            configuredOrigin ||
            (isLocalHost ? window.location.origin : DEFAULT_SITE_URL)
        const meta = buildPageMeta(tool, origin, toolSeoList)

        document.documentElement.lang = SITE_LANG
        document.title = meta.title

        upsertMeta('meta[name="description"]', {
            name: 'description',
            content: meta.description
        })
        upsertMeta('meta[name="keywords"]', {
            name: 'keywords',
            content: meta.keywords
        })
        upsertLink('link[rel="canonical"]', {
            rel: 'canonical',
            href: meta.canonical
        })

        upsertMeta('meta[property="og:type"]', {
            property: 'og:type',
            content: 'website'
        })
        upsertMeta('meta[property="og:site_name"]', {
            property: 'og:site_name',
            content: SITE_NAME
        })
        upsertMeta('meta[property="og:locale"]', {
            property: 'og:locale',
            content: SITE_LOCALE
        })
        upsertMeta('meta[property="og:title"]', {
            property: 'og:title',
            content: meta.title
        })
        upsertMeta('meta[property="og:description"]', {
            property: 'og:description',
            content: meta.description
        })
        upsertMeta('meta[property="og:url"]', {
            property: 'og:url',
            content: meta.ogUrl
        })
        upsertMeta('meta[property="og:image"]', {
            property: 'og:image',
            content: meta.ogImage
        })
        upsertMeta('meta[property="og:image:width"]', {
            property: 'og:image:width',
            content: OG_IMAGE_WIDTH
        })
        upsertMeta('meta[property="og:image:height"]', {
            property: 'og:image:height',
            content: OG_IMAGE_HEIGHT
        })
        upsertMeta('meta[property="og:image:alt"]', {
            property: 'og:image:alt',
            content: OG_IMAGE_ALT
        })

        upsertMeta('meta[name="twitter:card"]', {
            name: 'twitter:card',
            content: 'summary_large_image'
        })
        upsertMeta('meta[name="twitter:title"]', {
            name: 'twitter:title',
            content: meta.title
        })
        upsertMeta('meta[name="twitter:description"]', {
            name: 'twitter:description',
            content: meta.description
        })
        upsertMeta('meta[name="twitter:image"]', {
            name: 'twitter:image',
            content: meta.ogImage
        })
        upsertMeta('meta[name="twitter:image:alt"]', {
            name: 'twitter:image:alt',
            content: OG_IMAGE_ALT
        })

        upsertJsonLd(meta.jsonLd)
    }, [pathname])
}

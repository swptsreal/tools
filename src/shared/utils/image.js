export const IMAGE_FORMATS = [
    { value: 'image/png', label: 'PNG', extension: 'png' },
    { value: 'image/jpeg', label: 'JPEG', extension: 'jpg' },
    { value: 'image/webp', label: 'WebP', extension: 'webp' }
]

const imageFormatByMime = Object.fromEntries(
    IMAGE_FORMATS.map((format) => [format.value, format])
)

const imageExtensions = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg', 'avif', 'ico'])

export function imageFormatForMime(type) {
    return imageFormatByMime[type] ?? null
}

export function imageFormatLabel(type) {
    return imageFormatByMime[type]?.label ?? type?.replace('image/', '').toUpperCase() ?? 'Image'
}

export function extensionForMime(type) {
    return imageFormatByMime[type]?.extension ?? 'img'
}

export function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'

    const units = ['B', 'KB', 'MB', 'GB']
    const power = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
    const value = bytes / 1024 ** power

    return `${power === 0 || value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[power]}`
}

export function formatDimensions(width, height) {
    return `${Math.round(width)} × ${Math.round(height)} px`
}

export function formatSizeChange(originalSize, nextSize) {
    if (!originalSize || !nextSize) return ''

    const difference = nextSize - originalSize
    const percent = Math.round((Math.abs(difference) / originalSize) * 100)

    if (difference === 0) return 'Same size'
    return difference < 0 ? `${percent}% smaller` : `${percent}% larger`
}

export function baseName(filename = 'image') {
    return filename.replace(/\.[^.]+$/, '') || 'image'
}

export function supportsQuality(type) {
    return type === 'image/jpeg' || type === 'image/webp'
}

export function isImageFile(file) {
    if (!file) return false
    if (file.type?.startsWith('image/')) return true

    const extension = file.name?.split('.').pop()?.toLowerCase()
    return imageExtensions.has(extension)
}

export function loadImageUrl(url) {
    return new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () =>
            resolve({
                image,
                url,
                width: image.naturalWidth,
                height: image.naturalHeight
            })
        image.onerror = () =>
            reject(
                new Error(
                    'Unable to read this image. Try a PNG, JPEG, WebP, GIF, or SVG file.'
                )
            )
        image.src = url
    })
}

export function loadImageFile(file) {
    if (!isImageFile(file)) {
        return Promise.reject(new Error('Choose an image file to continue.'))
    }

    const url = URL.createObjectURL(file)
    return loadImageUrl(url)
        .then((loaded) => ({
            ...loaded,
            name: file.name,
            size: file.size,
            type: file.type || 'image/*'
        }))
        .catch((error) => {
            URL.revokeObjectURL(url)
            throw error
        })
}

export function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (event) => resolve(event.target.result)
        reader.onerror = () => reject(new Error('Could not read this file.'))
        reader.readAsDataURL(file)
    })
}

function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('This browser could not export the image.'))
                    return
                }
                resolve(blob)
            },
            type,
            quality
        )
    })
}

export async function renderImageBlob(
    image,
    { width, height, type, quality = 0.85, background = '#ffffff' } = {}
) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width))
    canvas.height = Math.max(1, Math.round(height))

    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is not available in this browser.')

    if (type === 'image/jpeg') {
        context.fillStyle = background
        context.fillRect(0, 0, canvas.width, canvas.height)
    }

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    return canvasToBlob(canvas, type, supportsQuality(type) ? quality : undefined)
}

export function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}

export function dataUrlToBlob(dataUrl) {
    const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl.trim())
    if (!match) {
        throw new Error('Paste an image data URL that starts with data:image/.')
    }
    if (!match[2]) {
        throw new Error('Paste a Base64 image data URL, not a plain URL.')
    }

    const type = match[1] || 'application/octet-stream'
    if (!type.startsWith('image/')) {
        throw new Error('The data URL must contain an image MIME type.')
    }

    const binary = atob(match[3].replace(/\s+/g, ''))
    const bytes = Uint8Array.from(binary, (char) => char.codePointAt(0))

    return new Blob([bytes], { type })
}

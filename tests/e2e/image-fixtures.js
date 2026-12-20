import { deflateSync } from 'node:zlib'

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

function crc32(buffer) {
    let crc = 0xffffffff

    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
        }
    }

    return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
    const typeBuffer = Buffer.from(type, 'ascii')
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const checksum = Buffer.alloc(4)
    checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])))
    return Buffer.concat([length, typeBuffer, data, checksum])
}

export function makePngBuffer(width, height, pixel = (x, y) => [x * 31, y * 47, 128, 255]) {
    const header = Buffer.alloc(13)
    header.writeUInt32BE(width, 0)
    header.writeUInt32BE(height, 4)
    header[8] = 8
    header[9] = 6
    header[10] = 0
    header[11] = 0
    header[12] = 0

    const rowLength = width * 4
    const raw = Buffer.alloc((rowLength + 1) * height)

    for (let y = 0; y < height; y++) {
        const rowStart = y * (rowLength + 1)
        raw[rowStart] = 0
        for (let x = 0; x < width; x++) {
            const [red, green, blue, alpha] = pixel(x, y)
            const offset = rowStart + 1 + x * 4
            raw[offset] = red
            raw[offset + 1] = green
            raw[offset + 2] = blue
            raw[offset + 3] = alpha
        }
    }

    return Buffer.concat([
        PNG_SIGNATURE,
        pngChunk('IHDR', header),
        pngChunk('IDAT', deflateSync(raw)),
        pngChunk('IEND', Buffer.alloc(0))
    ])
}

export function pngDataUrl(width = 8, height = 6) {
    return `data:image/png;base64,${makePngBuffer(width, height).toString('base64')}`
}

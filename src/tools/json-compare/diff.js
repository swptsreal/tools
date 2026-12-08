const INDENT = '  '
const ID_KEYS = ['id', '_id', 'uuid', 'key', 'code', 'name']

export function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isPrimitive(value) {
    return value === null || typeof value !== 'object'
}

export function canonicalize(value) {
    if (Array.isArray(value)) {
        return `[${value.map(canonicalize).join(',')}]`
    }

    if (isPlainObject(value)) {
        const entries = Object.keys(value)
            .sort()
            .map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`)

        return `{${entries.join(',')}}`
    }

    return JSON.stringify(value)
}

function addLine(lines, type, indent, text) {
    lines.push({ type, text: `${INDENT.repeat(indent)}${text}` })
}

function pushValue(lines, value, indent, type, prefix = '', comma = '') {
    const parts = JSON.stringify(value, null, 2).split('\n')

    parts.forEach((part, index) => {
        addLine(lines, type, indent, index === 0 ? `${prefix}${part}` : part)
    })

    if (comma) {
        lines[lines.length - 1].text += comma
    }
}

function matchByIdentity(left, right) {
    if (!isPlainObject(left) || !isPlainObject(right)) return false

    return ID_KEYS.some(
        (key) =>
            Object.prototype.hasOwnProperty.call(left, key) &&
            Object.prototype.hasOwnProperty.call(right, key) &&
            isPrimitive(left[key]) &&
            left[key] === right[key]
    )
}

function matchArrayByPosition(left, right) {
    const length = Math.max(left.length, right.length)
    const entries = []

    for (let index = 0; index < length; index += 1) {
        if (index < left.length && index < right.length) {
            entries.push({
                type: 'pair',
                left: left[index],
                right: right[index]
            })
        } else if (index < right.length) {
            entries.push({ type: 'added', value: right[index] })
        } else {
            entries.push({ type: 'removed', value: left[index] })
        }
    }

    return entries
}

function matchArrayItems(left, right) {
    const buckets = new Map()
    const matchedLeft = new Set()
    const rightToLeft = new Map()

    left.forEach((value, index) => {
        const key = canonicalize(value)

        if (!buckets.has(key)) buckets.set(key, [])
        buckets.get(key).push(index)
    })

    right.forEach((value, index) => {
        const bucket = buckets.get(canonicalize(value))

        if (bucket?.length) {
            const leftIndex = bucket.shift()
            matchedLeft.add(leftIndex)
            rightToLeft.set(index, leftIndex)
        }
    })

    right.forEach((value, index) => {
        if (rightToLeft.has(index)) return

        for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
            if (matchedLeft.has(leftIndex)) continue
            if (!matchByIdentity(left[leftIndex], value)) continue

            matchedLeft.add(leftIndex)
            rightToLeft.set(index, leftIndex)
            break
        }
    })

    const leftToRight = new Map()
    rightToLeft.forEach((leftIndex, rightIndex) => {
        leftToRight.set(leftIndex, rightIndex)
    })

    const entries = []

    left.forEach((value, leftIndex) => {
        if (!leftToRight.has(leftIndex)) {
            entries.push({ type: 'removed', value })
            return
        }

        const rightIndex = leftToRight.get(leftIndex)
        entries.push({
            type: 'pair',
            left: value,
            right: right[rightIndex]
        })
    })

    right.forEach((value, rightIndex) => {
        if (!rightToLeft.has(rightIndex)) {
            entries.push({ type: 'added', value })
        }
    })

    return entries
}

function diffNode(left, right, indent, prefix, comma, lines, options) {
    if (isPlainObject(left) && isPlainObject(right)) {
        const keys = Array.from(
            new Set([...Object.keys(left), ...Object.keys(right)])
        ).sort()

        if (keys.length === 0) {
            pushValue(lines, right, indent, 'unchanged', prefix, comma)
            return
        }

        addLine(lines, 'unchanged', indent, `${prefix}{`)

        keys.forEach((key, index) => {
            const childComma = index < keys.length - 1 ? ',' : ''
            const childPrefix = `${JSON.stringify(key)}: `
            const inLeft = Object.prototype.hasOwnProperty.call(left, key)
            const inRight = Object.prototype.hasOwnProperty.call(right, key)

            if (inLeft && inRight) {
                diffNode(
                    left[key],
                    right[key],
                    indent + 1,
                    childPrefix,
                    childComma,
                    lines,
                    options
                )
            } else if (inRight) {
                pushValue(
                    lines,
                    right[key],
                    indent + 1,
                    'added',
                    childPrefix,
                    childComma
                )
            } else {
                pushValue(
                    lines,
                    left[key],
                    indent + 1,
                    'removed',
                    childPrefix,
                    childComma
                )
            }
        })

        addLine(lines, 'unchanged', indent, `}${comma}`)
        return
    }

    if (Array.isArray(left) && Array.isArray(right)) {
        if (left.length === 0 && right.length === 0) {
            pushValue(lines, right, indent, 'unchanged', prefix, comma)
            return
        }

        addLine(lines, 'unchanged', indent, `${prefix}[`)

        const entries = options.ignoreArrayOrder
            ? matchArrayItems(left, right)
            : matchArrayByPosition(left, right)

        entries.forEach((entry, index) => {
            const entryComma = index < entries.length - 1 ? ',' : ''

            if (entry.type === 'pair') {
                diffNode(
                    entry.left,
                    entry.right,
                    indent + 1,
                    '',
                    entryComma,
                    lines,
                    options
                )
                return
            }

            pushValue(
                lines,
                entry.value,
                indent + 1,
                entry.type,
                '',
                entryComma
            )
        })

        addLine(lines, 'unchanged', indent, `]${comma}`)
        return
    }

    if (canonicalize(left) === canonicalize(right)) {
        pushValue(lines, right, indent, 'unchanged', prefix, comma)
        return
    }

    pushValue(lines, left, indent, 'removed', prefix, comma)
    pushValue(lines, right, indent, 'added', prefix, comma)
}

export function diffJson(left, right, options = {}) {
    const lines = []
    diffNode(left, right, 0, '', '', lines, {
        ignoreArrayOrder: options.ignoreArrayOrder !== false
    })

    return lines
}

export function diffStats(lines) {
    return lines.reduce(
        (stats, line) => {
            stats[line.type] += 1
            return stats
        },
        { added: 0, removed: 0, unchanged: 0 }
    )
}

export function serializeDiff(lines) {
    return lines
        .map((line) => {
            const sign =
                line.type === 'added'
                    ? '+'
                    : line.type === 'removed'
                      ? '-'
                      : ' '

            return `${sign} ${line.text}`
        })
        .join('\n')
}

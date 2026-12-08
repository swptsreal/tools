import { useEffect, useRef, useState } from 'react'
import { getMermaidRenderTarget } from '../../shared/utils/mermaidRenderTarget.js'

let mermaidInstance = null
async function getMermaid() {
    if (!mermaidInstance) {
        const mod = await import('mermaid')
        mermaidInstance = mod.default
        mermaidInstance.initialize({
            startOnLoad: false,
            theme: 'default',
            htmlLabels: false,
            securityLevel: 'strict',
            suppressErrorRendering: true,
            suppressErrorLogging: true
        })
    }
    return mermaidInstance
}

export function MermaidPreview({ value, theme }) {
    const [svg, setSvg] = useState('')
    const [error, setError] = useState('')
    const [scale, setScale] = useState(1)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [isPanning, setIsPanning] = useState(false)
    const dragRef = useRef(null)

    const MAX_SCALE = 5
    const MIN_SCALE = 0.5
    const SCALE_STEP = 0.5

    useEffect(() => {
        let cancelled = false
        async function renderPreview() {
            if (!value.trim()) {
                setSvg('')
                setError('')
                return
            }
            try {
                const mermaid = await getMermaid()
                mermaid.initialize({
                    htmlLabels: false,
                    theme: theme?.toLowerCase() === 'dark' ? 'dark' : 'default'
                })
                const result = await mermaid.render(
                    `mermaid-${Date.now()}`,
                    value,
                    getMermaidRenderTarget()
                )
                if (!cancelled) {
                    setSvg(result.svg)
                    setError('')
                }
            } catch (renderError) {
                if (!cancelled) {
                    setSvg('')
                    setError(renderError.message)
                }
            }
        }
        renderPreview()
        return () => {
            cancelled = true
        }
    }, [value])

    const startPan = (event) => {
        if (!svg || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startPan: pan
        }
        setIsPanning(true)
    }

    const movePan = (event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        setPan({
            x: drag.startPan.x + event.clientX - drag.startX,
            y: drag.startPan.y + event.clientY - drag.startY
        })
    }

    const stopPan = (event) => {
        if (dragRef.current?.pointerId !== event.pointerId) return
        dragRef.current = null
        setIsPanning(false)
    }

    const resetView = () => {
        setScale(1)
        setPan({ x: 0, y: 0 })
    }

    return (
        <div className="mermaid-preview">
            <div className="preview-toolbar">
                <button
                    onClick={() =>
                        setScale((current) =>
                            Math.max(MIN_SCALE, current - SCALE_STEP)
                        )
                    }
                >
                    -
                </button>
                <span>{Math.round(scale * 100)}%</span>
                <button
                    onClick={() =>
                        setScale((current) =>
                            Math.min(MAX_SCALE, current + SCALE_STEP)
                        )
                    }
                >
                    +
                </button>
                <button onClick={resetView}>Reset</button>
            </div>
            <div
                className={`preview-canvas${isPanning ? ' is-panning' : ''}`}
                onPointerDown={startPan}
                onPointerMove={movePan}
                onPointerUp={stopPan}
                onPointerCancel={stopPan}
            >
                {error ? <pre className="tool-error">{error}</pre> : null}
                {!error && svg ? (
                    <div
                        className="mermaid-svg"
                        style={{
                            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`
                        }}
                        dangerouslySetInnerHTML={{ __html: svg }}
                    />
                ) : null}
            </div>
        </div>
    )
}

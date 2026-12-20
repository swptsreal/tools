import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Checkbox, InputNumber, message, Radio, Slider } from 'antd'
import { Download, RotateCcw, Scaling } from 'lucide-react'
import ImageDropzone from '../../shared/components/ImageDropzone.jsx'
import ImagePreview from '../../shared/components/ImagePreview.jsx'
import { SplitWorkspace } from '../../shared/components/SplitWorkspace.jsx'
import { useToolActions } from '../../shared/components/ToolChromeContext.jsx'
import {
    IMAGE_FORMATS,
    baseName,
    downloadBlob,
    extensionForMime,
    formatBytes,
    formatDimensions,
    formatSizeChange,
    imageFormatLabel,
    loadImageFile,
    renderImageBlob,
    supportsQuality
} from '../../shared/utils/image.js'
import './style.css'

const formatOptions = IMAGE_FORMATS.map((format) => ({
    label: format.label,
    value: format.value
}))

const MAX_DIMENSION = 12000

function clampDimension(value) {
    return Math.min(Math.max(Math.round(Number(value) || 1), 1), MAX_DIMENSION)
}

export default function ImageResizerTool() {
    const [source, setSource] = useState(null)
    const [width, setWidth] = useState(1)
    const [height, setHeight] = useState(1)
    const [lockRatio, setLockRatio] = useState(true)
    const [format, setFormat] = useState('image/png')
    const [quality, setQuality] = useState(0.9)
    const [result, setResult] = useState(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const loadRequest = useRef(0)
    const runRequest = useRef(0)

    useEffect(() => () => {
        if (source?.url) URL.revokeObjectURL(source.url)
    }, [source])

    useEffect(() => () => {
        if (result?.url) URL.revokeObjectURL(result.url)
    }, [result])

    const selectFile = async (file) => {
        const request = ++loadRequest.current
        setError('')
        setResult(null)

        try {
            const loaded = await loadImageFile(file)
            if (request !== loadRequest.current) {
                URL.revokeObjectURL(loaded.url)
                return
            }
            setSource(loaded)
            setWidth(loaded.width)
            setHeight(loaded.height)
            setFormat(
                loaded.type === 'image/jpeg' || loaded.type === 'image/webp'
                    ? loaded.type
                    : 'image/png'
            )
        } catch (err) {
            if (request === loadRequest.current) setError(err.message)
        }
    }

    const changeWidth = (value) => {
        const next = clampDimension(value)
        setWidth(next)
        if (lockRatio && source) {
            setHeight(clampDimension((next * source.height) / source.width))
        }
        setResult(null)
    }

    const changeHeight = (value) => {
        const next = clampDimension(value)
        setHeight(next)
        if (lockRatio && source) {
            setWidth(clampDimension((next * source.width) / source.height))
        }
        setResult(null)
    }

    const changeFormat = (value) => {
        setFormat(value)
        setResult(null)
    }

    const changeQuality = (value) => {
        setQuality(value / 100)
        setResult(null)
    }

    const resize = async () => {
        if (!source) {
            message.warning('Choose an image first.')
            return
        }

        const request = ++runRequest.current
        setBusy(true)

        try {
            const targetWidth = clampDimension(width)
            const targetHeight = clampDimension(height)
            const blob = await renderImageBlob(source.image, {
                width: targetWidth,
                height: targetHeight,
                type: format,
                quality
            })
            if (request !== runRequest.current) return

            setResult({
                blob,
                url: URL.createObjectURL(blob),
                width: targetWidth,
                height: targetHeight,
                size: blob.size,
                type: blob.type
            })
            setError('')
        } catch (err) {
            if (request === runRequest.current) {
                setResult(null)
                setError(err.message)
            }
        } finally {
            if (request === runRequest.current) setBusy(false)
        }
    }

    const download = () => {
        if (!result) return
        downloadBlob(
            result.blob,
            `${baseName(source?.name)}-${result.width}x${result.height}.${extensionForMime(result.type)}`
        )
    }

    const reset = () => {
        loadRequest.current++
        runRequest.current++
        setSource(null)
        setResult(null)
        setError('')
        setBusy(false)
        setWidth(1)
        setHeight(1)
        setLockRatio(true)
        setFormat('image/png')
        setQuality(0.9)
    }

    const actions = useMemo(() => (
        <>
            <Button
                type="primary"
                icon={<Scaling size={16} />}
                onClick={resize}
                loading={busy}
            >
                Resize Image
            </Button>
            <Button icon={<Download size={16} />} onClick={download} disabled={!result}>
                Download
            </Button>
            <Button icon={<RotateCcw size={16} />} onClick={reset}>
                Reset
            </Button>
        </>
    ), [busy, result, source, width, height, format, quality])

    useToolActions(actions)

    return (
        <div className="tool-page image-tool-page">
            <SplitWorkspace
                leftToolbar={(
                    <>
                        <span className="tool-function-label">Size</span>
                        <InputNumber
                            className="image-dimension-input"
                            aria-label="Width"
                            min={1}
                            max={MAX_DIMENSION}
                            size="small"
                            value={width}
                            disabled={!source}
                            onChange={changeWidth}
                        />
                        <span className="image-dimension-separator" aria-hidden="true">×</span>
                        <InputNumber
                            className="image-dimension-input"
                            aria-label="Height"
                            min={1}
                            max={MAX_DIMENSION}
                            size="small"
                            value={height}
                            disabled={!source}
                            onChange={changeHeight}
                        />
                        <Checkbox
                            checked={lockRatio}
                            onChange={(event) => setLockRatio(event.target.checked)}
                        >
                            Lock aspect ratio
                        </Checkbox>
                        <span className="tool-function-label">Format</span>
                        <Radio.Group
                            optionType="button"
                            size="small"
                            value={format}
                            onChange={(event) => changeFormat(event.target.value)}
                            options={formatOptions}
                        />
                        {supportsQuality(format) ? (
                            <div className="image-quality-control">
                                <span className="tool-function-label">Quality</span>
                                <Slider
                                    aria-label="Quality"
                                    min={10}
                                    max={100}
                                    value={Math.round(quality * 100)}
                                    onChange={changeQuality}
                                />
                                <span className="image-quality-value">{Math.round(quality * 100)}%</span>
                            </div>
                        ) : null}
                    </>
                )}
                left={(
                    <div className="image-tool-panel image-source-panel">
                        <ImageDropzone onSelect={selectFile} disabled={busy} />
                        {source ? (
                            <div className="image-card">
                                <div className="image-card-head">
                                    <strong title={source.name}>{source.name}</strong>
                                    <span>{formatBytes(source.size)}</span>
                                </div>
                                <ImagePreview src={source.url} alt="Source preview" />
                                <div className="image-facts">
                                    <span>{formatDimensions(source.width, source.height)}</span>
                                    <span>{imageFormatLabel(source.type)}</span>
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
                right={(
                    <div className="image-tool-panel image-result-panel">
                        {error ? <pre className="image-error">{error}</pre> : null}
                        {!error && result ? (
                            <div className="image-card">
                                <div className="image-card-head">
                                    <strong>Resized image</strong>
                                    <span className="image-badge">{imageFormatLabel(result.type)}</span>
                                </div>
                                <ImagePreview src={result.url} alt="Resized preview" />
                                <div className="image-size-comparison">
                                    <span>Original <strong>{formatBytes(source.size)}</strong></span>
                                    <span aria-hidden="true">→</span>
                                    <span>Output <strong>{formatBytes(result.size)}</strong></span>
                                </div>
                                <div className="image-facts">
                                    <span>{formatDimensions(result.width, result.height)}</span>
                                    <span>{formatSizeChange(source.size, result.size)}</span>
                                </div>
                            </div>
                        ) : null}
                        {!error && !result ? (
                            <div className="image-empty-state">
                                Choose an image, set the target size, then resize it locally.
                            </div>
                        ) : null}
                    </div>
                )}
            />
        </div>
    )
}

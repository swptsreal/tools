import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, message, Radio, Slider } from 'antd'
import { Download, ImageDown, RotateCcw } from 'lucide-react'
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

export default function ImageConverterTool() {
    const [source, setSource] = useState(null)
    const [format, setFormat] = useState('image/png')
    const [quality, setQuality] = useState(0.85)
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
            setFormat(
                loaded.type === 'image/jpeg' || loaded.type === 'image/webp'
                    ? loaded.type
                    : 'image/png'
            )
        } catch (err) {
            if (request === loadRequest.current) setError(err.message)
        }
    }

    const changeFormat = (value) => {
        setFormat(value)
        setResult(null)
    }

    const changeQuality = (value) => {
        setQuality(value / 100)
        setResult(null)
    }

    const convert = async () => {
        if (!source) {
            message.warning('Choose an image first.')
            return
        }

        const request = ++runRequest.current
        setBusy(true)

        try {
            const blob = await renderImageBlob(source.image, {
                width: source.width,
                height: source.height,
                type: format,
                quality
            })
            if (request !== runRequest.current) return

            setResult({
                blob,
                url: URL.createObjectURL(blob),
                width: source.width,
                height: source.height,
                size: blob.size,
                type: blob.type
            })
            setError('')

            if (blob.type !== format) {
                message.warning(
                    `This browser exported ${imageFormatLabel(blob.type)} instead of ${imageFormatLabel(format)}.`
                )
            }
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
            `${baseName(source?.name)}-converted.${extensionForMime(result.type)}`
        )
    }

    const reset = () => {
        loadRequest.current++
        runRequest.current++
        setSource(null)
        setResult(null)
        setError('')
        setBusy(false)
        setFormat('image/png')
        setQuality(0.85)
    }

    const actions = useMemo(() => (
        <>
            <Button
                type="primary"
                icon={<ImageDown size={16} />}
                onClick={convert}
                loading={busy}
            >
                Convert Image
            </Button>
            <Button icon={<Download size={16} />} onClick={download} disabled={!result}>
                Download
            </Button>
            <Button icon={<RotateCcw size={16} />} onClick={reset}>
                Reset
            </Button>
        </>
    ), [busy, result, source, format, quality])

    useToolActions(actions)

    return (
        <div className="tool-page image-tool-page">
            <SplitWorkspace
                leftToolbar={(
                    <>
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
                                    <strong>Converted image</strong>
                                    <span className="image-badge">{imageFormatLabel(result.type)}</span>
                                </div>
                                <ImagePreview src={result.url} alt="Converted preview" />
                                <div className="image-size-comparison">
                                    <span>Original <strong>{formatBytes(source.size)}</strong></span>
                                    <span aria-hidden="true">→</span>
                                    <span>Output <strong>{formatBytes(result.size)}</strong></span>
                                </div>
                                <div className="image-facts">
                                    <span>{formatDimensions(result.width, result.height)}</span>
                                    <span>{formatSizeChange(source.size, result.size)}</span>
                                    <span>{Math.round(quality * 100)}% quality</span>
                                </div>
                            </div>
                        ) : null}
                        {!error && !result ? (
                            <div className="image-empty-state">
                                Choose an image, pick a format, then convert it locally.
                            </div>
                        ) : null}
                    </div>
                )}
            />
        </div>
    )
}

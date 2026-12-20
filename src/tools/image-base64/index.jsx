import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, message, Radio } from 'antd'
import { Clipboard, Download, FileCode2, ImageDown, RotateCcw } from 'lucide-react'
import FormatterInput from '../../shared/components/FormatterInput.jsx'
import FormatterOutput from '../../shared/components/FormatterOutput.jsx'
import ImageDropzone from '../../shared/components/ImageDropzone.jsx'
import ImagePreview from '../../shared/components/ImagePreview.jsx'
import { SplitWorkspace } from '../../shared/components/SplitWorkspace.jsx'
import { useToolActions } from '../../shared/components/ToolChromeContext.jsx'
import { copyText } from '../../shared/utils/clipboard.js'
import { downloadTextFile } from '../../shared/utils/download.js'
import {
    dataUrlToBlob,
    downloadBlob,
    extensionForMime,
    formatBytes,
    formatDimensions,
    imageFormatLabel,
    loadImageFile,
    loadImageUrl,
    readFileAsDataUrl
} from '../../shared/utils/image.js'
import './style.css'

const modeOptions = [
    { label: 'Image to Base64', value: 'encode' },
    { label: 'Base64 to Image', value: 'decode' }
]

export default function ImageBase64Tool() {
    const [mode, setMode] = useState('encode')
    const [source, setSource] = useState(null)
    const [text, setText] = useState('')
    const [resultText, setResultText] = useState('')
    const [resultImage, setResultImage] = useState(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const loadRequest = useRef(0)
    const runRequest = useRef(0)

    useEffect(() => () => {
        if (source?.url) URL.revokeObjectURL(source.url)
    }, [source])

    const selectFile = async (file) => {
        const request = ++loadRequest.current
        setError('')
        setResultText('')

        try {
            const loaded = await loadImageFile(file)
            if (request !== loadRequest.current) {
                URL.revokeObjectURL(loaded.url)
                return
            }
            setSource({ ...loaded, file })
        } catch (err) {
            if (request === loadRequest.current) setError(err.message)
        }
    }

    const encode = async () => {
        if (!source) {
            message.warning('Choose an image first.')
            return
        }

        const request = ++runRequest.current
        setBusy(true)

        try {
            const dataUrl = await readFileAsDataUrl(source.file)
            if (request !== runRequest.current) return
            setResultText(dataUrl)
            setError('')
        } catch (err) {
            if (request === runRequest.current) {
                setResultText('')
                setError(err.message)
            }
        } finally {
            if (request === runRequest.current) setBusy(false)
        }
    }

    const decode = async () => {
        const request = ++runRequest.current
        setBusy(true)

        try {
            const value = text.trim().replace(/\s+/g, '')
            if (!value) throw new Error('Paste an image data URL to decode.')

            const blob = dataUrlToBlob(value)
            const loaded = await loadImageUrl(value)
            if (request !== runRequest.current) return

            setResultImage({
                ...loaded,
                blob,
                size: blob.size,
                type: blob.type
            })
            setError('')
        } catch (err) {
            if (request === runRequest.current) {
                setResultImage(null)
                setError(err.message)
            }
        } finally {
            if (request === runRequest.current) setBusy(false)
        }
    }

    const run = () => (mode === 'encode' ? encode() : decode())

    const copy = async () => {
        const value = mode === 'encode' ? resultText : resultImage?.url
        const copyResult = await copyText(value)
        message[copyResult.ok ? 'success' : 'warning'](copyResult.message)
    }

    const download = () => {
        if (mode === 'encode' && resultText) {
            downloadTextFile(resultText, 'image-base64.txt')
            return
        }
        if (mode === 'decode' && resultImage) {
            downloadBlob(
                resultImage.blob,
                `decoded.${extensionForMime(resultImage.type)}`
            )
        }
    }

    const changeMode = (nextMode) => {
        if (nextMode === mode) return
        runRequest.current++
        setMode(nextMode)
        setError('')
        setResultText('')
        setResultImage(null)
        setBusy(false)
    }

    const reset = () => {
        loadRequest.current++
        runRequest.current++
        setSource(null)
        setText('')
        setResultText('')
        setResultImage(null)
        setError('')
        setBusy(false)
    }

    const hasResult =
        mode === 'encode' ? Boolean(resultText) : Boolean(resultImage)

    const actions = useMemo(() => (
        <>
            <Button
                type="primary"
                icon={mode === 'encode' ? <FileCode2 size={16} /> : <ImageDown size={16} />}
                onClick={run}
                loading={busy}
            >
                {mode === 'encode' ? 'Encode Base64' : 'Decode Base64'}
            </Button>
            <Button icon={<Clipboard size={16} />} onClick={copy} disabled={!hasResult}>
                Copy
            </Button>
            <Button icon={<Download size={16} />} onClick={download} disabled={!hasResult}>
                Download
            </Button>
            <Button icon={<RotateCcw size={16} />} onClick={reset}>
                Reset
            </Button>
        </>
    ), [busy, mode, hasResult, resultText, resultImage, source, text])

    useToolActions(actions)

    return (
        <div className="tool-page image-tool-page">
            <SplitWorkspace
                leftToolbar={(
                    <>
                        <span className="tool-function-label">Mode</span>
                        <Radio.Group
                            optionType="button"
                            size="small"
                            value={mode}
                            onChange={(event) => changeMode(event.target.value)}
                            options={modeOptions}
                        />
                    </>
                )}
                left={mode === 'encode' ? (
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
                ) : (
                    <FormatterInput
                        language="text"
                        className="tool-editor"
                        value={text}
                        onChange={(event) => {
                            setText(event.target.value)
                            setResultImage(null)
                            setError('')
                        }}
                        spellCheck={false}
                        ariaLabel="Base64 image data"
                        placeholder="Paste data:image/png;base64,..."
                    />
                )}
                right={(
                    <div className="image-tool-panel image-result-panel">
                        {error ? <pre className="image-error">{error}</pre> : null}
                        {!error && mode === 'encode' && resultText ? (
                            <div className="image-base64-output">
                                <div className="image-card-head">
                                    <strong>Base64 data URL</strong>
                                    <span className="image-badge">
                                        {formatBytes(resultText.length)}
                                    </span>
                                </div>
                                <FormatterOutput code={resultText} language="text" />
                            </div>
                        ) : null}
                        {!error && mode === 'decode' && resultImage ? (
                            <div className="image-card">
                                <div className="image-card-head">
                                    <strong>Decoded image</strong>
                                    <span className="image-badge">
                                        {imageFormatLabel(resultImage.type)}
                                    </span>
                                </div>
                                <ImagePreview src={resultImage.url} alt="Decoded preview" />
                                <div className="image-facts">
                                    <span>{formatDimensions(resultImage.width, resultImage.height)}</span>
                                    <span>{formatBytes(resultImage.size)}</span>
                                </div>
                            </div>
                        ) : null}
                        {!error && !hasResult ? (
                            <div className="image-empty-state">
                                {mode === 'encode'
                                    ? 'Choose an image to generate a Base64 data URL locally.'
                                    : 'Paste a Base64 image data URL to preview and download the image.'}
                            </div>
                        ) : null}
                    </div>
                )}
            />
        </div>
    )
}

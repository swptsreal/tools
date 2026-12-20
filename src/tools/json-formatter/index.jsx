import { useMemo, useState } from 'react'
import { Button, Checkbox, Input, message, Radio, Upload } from 'antd'
import { Braces, Clipboard, Download, FileUp, Shrink } from 'lucide-react'
import { SplitWorkspace } from '../../shared/components/SplitWorkspace.jsx'
import { useToolActions } from '../../shared/components/ToolChromeContext.jsx'
import { useAutoRun } from '../../shared/hooks/useAutoRun.js'
import { copyText } from '../../shared/utils/clipboard.js'
import { downloadTextFile } from '../../shared/utils/download.js'
import { readTextFile } from '../../shared/utils/fileReader.js'
import { loadDraft } from '../../shared/utils/localDraft.js'
import { useDraft } from '../../shared/hooks/useDraft.js'
import { jsonExample } from './example.js'
import FormatterOutput from '../../shared/components/FormatterOutput.jsx'
import FormatterInput from '../../shared/components/FormatterInput.jsx'
import RevertExample from '../../shared/components/RevertExample.jsx'
import './style.css'

const toolId = 'json-formatter'

function sortJsonKeys(value) {
    if (Array.isArray(value)) return value.map(sortJsonKeys)
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortJsonKeys(value[key])]))
    }
    return value
}

function formatJson(value, spacing, sortKeys = false) {
    const parsed = JSON.parse(value)
    return JSON.stringify(sortKeys ? sortJsonKeys(parsed) : parsed, null, spacing)
}

export default function JsonFormatterTool() {
    const [value, setValue] = useDraft(toolId, jsonExample)
    const [result, setResult] = useState('')
    const [error, setError] = useState('')
    const [spacing, setSpacing] = useState(2)
    const [sortKeys, setSortKeys] = useState(false)

    const run = (selectedSpacing = spacing) => {
        try {
            setResult(formatJson(value, selectedSpacing, sortKeys))
            setError('')
        } catch (err) {
            setResult('')
            setError(`Invalid JSON: ${err.message}`)
        }
    }

    useAutoRun(run, [value, spacing, sortKeys])

    const openFile = async (file) => {
        setValue(await readTextFile(file))
        setResult('')
        setError('')
        message.success('Da mo file.')
        return false
    }

    const copy = async () => {
        const copyResult = await copyText(result || value)
        message[copyResult.ok ? 'success' : 'warning'](copyResult.message)
    }

    const resetExample = () => {
        setValue(jsonExample)
        setResult('')
        setError('')
    }

    const actions = useMemo(
        () => (
            <>
                <Upload beforeUpload={openFile} showUploadList={false} accept=".json,.txt">
                    <Button icon={<FileUp size={16} />}>Open</Button>
                </Upload>
                <Button icon={<Braces size={16} />} type="primary" onClick={() => run(spacing)}>Format</Button>
                <Button icon={<Shrink size={16} />} onClick={() => run(0)}>Minify</Button>
                <Button icon={<Clipboard size={16} />} onClick={copy}>Copy</Button>
                <Button icon={<Download size={16} />} onClick={() => downloadTextFile(result || value, 'formatted.json', 'application/json')}>Download</Button>
                <RevertExample onClick={resetExample} />
            </>
        ),
        [result, value]
    )

    useToolActions(actions)

    return (
        <div className="tool-page formatter-page">
            <SplitWorkspace
                leftToolbar={(
                    <>
                        <span className="tool-function-label">Indent</span>
                        <Radio.Group optionType="button" size="small" value={spacing} onChange={(event) => setSpacing(event.target.value)} options={[{ label: '2 spaces', value: 2 }, { label: '4 spaces', value: 4 }]} />
                        <Checkbox checked={sortKeys} onChange={(event) => setSortKeys(event.target.checked)}>Sort keys</Checkbox>
                    </>
                )}
                left={
                    <FormatterInput language="json"
                        className="tool-editor"
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                        spellCheck={false}
                    />
                }
                right={error ? <pre className="formatter-error">{error}</pre> : <FormatterOutput code={result} language="json" />}
            />
        </div>
    )
}



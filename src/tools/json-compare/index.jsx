import { useEffect, useMemo, useState } from 'react'
import { Button, Checkbox, message } from 'antd'
import {
    Clipboard,
    Download,
    GitCompareArrows,
    Shuffle
} from 'lucide-react'
import { useToolActions } from '../../shared/components/ToolChromeContext.jsx'
import { useAutoRun } from '../../shared/hooks/useAutoRun.js'
import FormatterInput from '../../shared/components/FormatterInput.jsx'
import { copyText } from '../../shared/utils/clipboard.js'
import { downloadTextFile } from '../../shared/utils/download.js'
import { loadDraft, saveDraft } from '../../shared/utils/localDraft.js'
import { leftJsonExample, rightJsonExample } from './example.js'
import RevertExample from '../../shared/components/RevertExample.jsx'
import { diffJson, diffStats, serializeDiff } from './diff.js'
import './style.css'

const leftDraftId = 'json-compare-left'
const rightDraftId = 'json-compare-right'

function JsonCompareEditor({ label, value, onChange }) {
    return (
        <label className="json-compare-editor-panel">
            <span className="json-compare-label">{label}</span>
            <FormatterInput
                language="json"
                className="tool-editor json-compare-editor"
                value={value}
                onChange={onChange}
                spellCheck={false}
            />
        </label>
    )
}

function DiffLine({ line }) {
    const sign =
        line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '

    return (
        <div className={`json-compare-line is-${line.type}`}>
            <span className="json-compare-line-sign" aria-hidden="true">
                {sign}
            </span>
            <span className="json-compare-line-code">{line.text || ' '}</span>
        </div>
    )
}

export default function JsonCompareTool() {
    const [leftValue, setLeftValue] = useState(() =>
        loadDraft(leftDraftId, leftJsonExample)
    )
    const [rightValue, setRightValue] = useState(() =>
        loadDraft(rightDraftId, rightJsonExample)
    )
    const [compared, setCompared] = useState(null)
    const [error, setError] = useState('')
    const [ignoreArrayOrder, setIgnoreArrayOrder] = useState(true)
    const [showUnchanged, setShowUnchanged] = useState(true)

    useEffect(() => {
        saveDraft(leftDraftId, leftValue)
    }, [leftValue])

    useEffect(() => {
        saveDraft(rightDraftId, rightValue)
    }, [rightValue])

    const compare = () => {
        try {
            let leftParsed
            let rightParsed
            try {
                leftParsed = JSON.parse(leftValue)
            } catch (err) {
                throw new Error(`Invalid original JSON: ${err.message}`)
            }
            try {
                rightParsed = JSON.parse(rightValue)
            } catch (err) {
                throw new Error(`Invalid changed JSON: ${err.message}`)
            }

            setCompared({ left: leftParsed, right: rightParsed })
            setError('')
        } catch (err) {
            setCompared(null)
            setError(err.message)
        }
    }

    useAutoRun(compare, [leftValue, rightValue])

    const swap = () => {
        setLeftValue(rightValue)
        setRightValue(leftValue)
        setCompared(null)
        setError('')
    }

    const lines = useMemo(
        () =>
            compared
                ? diffJson(compared.left, compared.right, { ignoreArrayOrder })
                : [],
        [compared, ignoreArrayOrder]
    )

    const stats = useMemo(() => diffStats(lines), [lines])

    const visibleLines = useMemo(
        () =>
            showUnchanged
                ? lines
                : lines.filter((line) => line.type !== 'unchanged'),
        [lines, showUnchanged]
    )

    const resultText = useMemo(() => serializeDiff(lines), [lines])

    const copy = async () => {
        const copyResult = await copyText(resultText)
        message[copyResult.ok ? 'success' : 'warning'](copyResult.message)
    }

    const resetExample = () => {
        setLeftValue(leftJsonExample)
        setRightValue(rightJsonExample)
        setCompared(null)
        setError('')
    }

    const hasChanges = stats.added + stats.removed > 0

    const actions = useMemo(
        () => (
            <>
                <Button
                    icon={<GitCompareArrows size={16} />}
                    type="primary"
                    onClick={compare}
                >
                    Compare
                </Button>
                <Button icon={<Shuffle size={16} />} onClick={swap}>
                    Swap
                </Button>
                <Button icon={<Clipboard size={16} />} onClick={copy}>
                    Copy Result
                </Button>
                <Button
                    icon={<Download size={16} />}
                    onClick={() =>
                        downloadTextFile(
                            resultText,
                            'json-compare.diff.txt',
                            'text/plain'
                        )
                    }
                >
                    Download
                </Button>
                <RevertExample onClick={resetExample} />
            </>
        ),
        [leftValue, resultText, rightValue]
    )

    useToolActions(actions)

    return (
        <div className="tool-page json-compare-page">
            <div className="json-compare-workspace">
                <div className="json-compare-editors split-left">
                    <JsonCompareEditor
                        label="Original JSON"
                        value={leftValue}
                        onChange={(event) => setLeftValue(event.target.value)}
                    />
                    <JsonCompareEditor
                        label="Changed JSON"
                        value={rightValue}
                        onChange={(event) => setRightValue(event.target.value)}
                    />
                </div>
                <section
                    className="json-compare-results-panel"
                    aria-label="Comparison results"
                >
                    {error ? (
                        <pre className="formatter-error">{error}</pre>
                    ) : (
                        <div className="json-compare-results">
                            <div className="json-compare-toolbar">
                                <div className="json-compare-options">
                                    <Checkbox
                                        checked={ignoreArrayOrder}
                                        onChange={(event) =>
                                            setIgnoreArrayOrder(
                                                event.target.checked
                                            )
                                        }
                                    >
                                        Ignore array order
                                    </Checkbox>
                                    <Checkbox
                                        checked={showUnchanged}
                                        onChange={(event) =>
                                            setShowUnchanged(event.target.checked)
                                        }
                                    >
                                        Show unchanged
                                    </Checkbox>
                                </div>
                                <div
                                    className="json-compare-stats"
                                    aria-live="polite"
                                >
                                    <span className="json-compare-stat is-added">
                                        {stats.added} added
                                    </span>
                                    <span className="json-compare-stat is-removed">
                                        {stats.removed} removed
                                    </span>
                                    <span className="json-compare-stat is-unchanged">
                                        {stats.unchanged} unchanged
                                    </span>
                                </div>
                            </div>
                            {compared ? (
                                visibleLines.length ? (
                                    <div className="json-compare-diff">
                                        {visibleLines.map((line, index) => (
                                            <DiffLine
                                                key={`${index}-${line.type}`}
                                                line={line}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="json-compare-empty">
                                        {hasChanges
                                            ? 'All changed lines are hidden by the current options.'
                                            : 'No differences. Both JSON documents are equivalent.'}
                                    </p>
                                )
                            ) : (
                                <p className="json-compare-empty">
                                    Paste two JSON documents and click Compare.
                                    Object keys and array items are compared
                                    regardless of order by default.
                                </p>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}

import { useEffect, useRef } from 'react'

const DEFAULT_DELAY = 300
const MANUAL_ACTION_SELECTOR = [
    '.header-actions',
    '.tool-actions',
    '.generator-form',
    '.fake-gen-form-panel',
    '.ant-popover'
].join(', ')

/**
 * Runs a tool's primary action automatically:
 * - immediately when the tool opens
 * - after a short debounce when its inputs or options change
 *   (typing, paste, select/checkbox changes all end up as state changes)
 *
 * Pending auto-runs are cancelled when the user presses one of the tool's
 * own action buttons, so a manual action always wins.
 */
export function useAutoRun(run, dependencies = [], delay = DEFAULT_DELAY) {
    const runRef = useRef(run)
    const firstRunRef = useRef(true)
    const timerRef = useRef(undefined)

    runRef.current = run

    useEffect(() => {
        const wait = firstRunRef.current ? 0 : delay
        firstRunRef.current = false

        const timer = window.setTimeout(() => runRef.current(), wait)
        timerRef.current = timer

        return () => window.clearTimeout(timer)
    }, [delay, ...dependencies])

    useEffect(() => {
        const onClick = (event) => {
            const target = event.target

            if (target instanceof Element && target.closest(MANUAL_ACTION_SELECTOR)) {
                window.clearTimeout(timerRef.current)
            }
        }

        document.addEventListener('click', onClick, true)
        return () => document.removeEventListener('click', onClick, true)
    }, [])
}

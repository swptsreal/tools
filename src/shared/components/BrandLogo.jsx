import { useId } from 'react'

export function BrandLogo({ size = 22, className = '' }) {
    const id = useId()
    const bgId = `ut-bg-${id}`
    const accentId = `ut-accent-${id}`

    return (
        <svg
            className={`brand-logo ${className}`.trim()}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            width={size}
            height={size}
            fill="none"
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <linearGradient
                    id={bgId}
                    x1="6"
                    y1="4"
                    x2="58"
                    y2="60"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="52%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <linearGradient
                    id={accentId}
                    x1="35"
                    y1="13"
                    x2="51"
                    y2="29"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#93c5fd" />
                </linearGradient>
            </defs>
            <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
            <rect
                x="2.75"
                y="2.75"
                width="58.5"
                height="58.5"
                rx="15.25"
                stroke="#ffffff"
                strokeOpacity="0.16"
                strokeWidth="1.5"
            />
            <rect x="13" y="13" width="16" height="16" rx="4.5" fill="#ffffff" />
            <circle cx="43" cy="21" r="8" fill={`url(#${accentId})`} />
            <rect x="13" y="35" width="38" height="16" rx="5.5" fill="#ffffff" />
        </svg>
    )
}

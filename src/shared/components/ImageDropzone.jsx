import { useRef, useState } from 'react'
import { Button } from 'antd'
import { ImagePlus } from 'lucide-react'
import './image-shared.css'

export default function ImageDropzone({
    onSelect,
    disabled = false,
    hint = 'PNG, JPEG, WebP, GIF, or SVG'
}) {
    const inputRef = useRef(null)
    const [dragging, setDragging] = useState(false)

    const chooseFile = (file) => {
        if (file) onSelect(file)
    }

    const onDrop = (event) => {
        event.preventDefault()
        setDragging(false)
        if (disabled) return
        chooseFile(event.dataTransfer.files?.[0])
    }

    return (
        <div
            className={`image-dropzone${dragging ? ' is-dragging' : ''}`}
            onDragEnter={(event) => {
                event.preventDefault()
                if (!disabled) setDragging(true)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
        >
            <input
                ref={inputRef}
                className="image-dropzone-input"
                type="file"
                accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg"
                aria-label="Upload image"
                disabled={disabled}
                onChange={(event) => {
                    chooseFile(event.target.files?.[0])
                    event.target.value = ''
                }}
            />
            <ImagePlus size={26} aria-hidden="true" />
            <strong>Drop an image here</strong>
            <span>{hint}</span>
            <Button
                size="small"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
            >
                Choose image
            </Button>
        </div>
    )
}

import './image-shared.css'

export default function ImagePreview({ src, alt, empty = 'No image yet' }) {
    if (!src) {
        return <div className="image-preview image-preview-empty">{empty}</div>
    }

    return (
        <div className="image-preview">
            <img src={src} alt={alt} />
        </div>
    )
}

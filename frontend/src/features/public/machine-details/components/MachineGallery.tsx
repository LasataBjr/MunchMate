import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ChevronLeft, ChevronRight, Package, X, ZoomIn } from 'lucide-react'
import { getMachinePhotoClip } from '../../machine-catalog/components/machinePhotoFrame'

export interface GalleryImage {
  id: number
  url: string
  alt: string
}

interface MachineGalleryProps {
  images: GalleryImage[]
}

const ZOOM_LEVEL = 2.5

// Click to zoom in or out. While zoomed, the image follows the mouse so you can look around.
// A key on the component resets the zoom whenever the image changes.
function ZoomableImage({ image }: { image: GalleryImage }) {
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')

  function updateOrigin(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setOrigin(`${x}% ${y}%`)
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        if (!zoomed) {
          if (event.detail > 0) updateOrigin(event)
          else setOrigin('50% 50%')
        }
        setZoomed((value) => !value)
      }}
      onMouseMove={(event) => {
        if (zoomed) updateOrigin(event)
      }}
      aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
      className={`max-w-full overflow-hidden rounded-xl bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
      }`}
    >
      <img
        src={image.url}
        alt={image.alt}
        draggable={false}
        className="h-[72dvh] w-[92vw] max-w-5xl select-none object-contain transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          transform: zoomed ? `scale(${ZOOM_LEVEL})` : 'scale(1)',
          transformOrigin: origin,
        }}
      />
    </button>
  )
}

function MachineGallery({ images }: MachineGalleryProps) {
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState<number[]>([])
  const [open, setOpen] = useState(false)

  const dialogRef = useRef<HTMLDialogElement>(null)

  const count = images.length
  const current = images[index]
  const showPlaceholder = !current || failed.includes(current.id)
  const clipPath = current ? getMachinePhotoClip(current.url) : undefined

  const go = (step: number) => setIndex((i) => (i + step + count) % count)

  const onKeyDown = (event: KeyboardEvent) => {
    if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    go(event.key === 'ArrowLeft' ? -1 : 1)
  }

  const markFailed = (id: number) =>
    setFailed((list) => (list.includes(id) ? list : [...list, id]))

  // Open and close the native dialog. The checks guard against React StrictMode running this twice.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // The page behind the viewer should not scroll
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <>
      <div role="group" aria-label="Machine images" onKeyDown={onKeyDown}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface-alt">
          {showPlaceholder ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-fg-muted">
              <Package className="h-14 w-14 opacity-50" aria-hidden="true" />
              <p className="text-sm">No image available</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Enlarge image: ${current.alt}`}
              aria-haspopup="dialog"
              className="absolute inset-0 flex cursor-zoom-in items-center justify-center p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-red"
            >
              <img
                src={current.url}
                alt=""
                onError={() => markFailed(current.id)}
                style={clipPath ? { clipPath } : undefined}
                className={`h-full object-contain ${clipPath ? 'w-auto max-w-full' : 'w-full mix-blend-multiply dark:mix-blend-normal'}`}
              />

              <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-fg-muted backdrop-blur">
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                Enlarge
              </span>
            </button>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-line bg-card/90 p-3 text-fg shadow-sm backdrop-blur transition hover:bg-card focus-visible:outline-2 focus-visible:outline-brand-red"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-line bg-card/90 p-3 text-fg shadow-sm backdrop-blur transition hover:bg-card focus-visible:outline-2 focus-visible:outline-brand-red"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-fg-muted backdrop-blur">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>

        {count > 1 && (
          <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {images.map((image, i) => (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index}
                  className={`aspect-square w-full overflow-hidden rounded-lg border-2 bg-surface-alt transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
                    i === index ? 'border-brand-red' : 'border-line opacity-70 hover:opacity-100'
                  }`}
                >
                  {failed.includes(image.id) ? (
                    <Package className="mx-auto h-5 w-5 text-fg-muted" aria-hidden="true" />
                  ) : (
                    <img
                      src={image.url}
                      alt=""
                      loading="lazy"
                      onError={() => markFailed(image.id)}
                      className="h-full w-full object-contain p-1"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Full-screen viewer. It sits outside the group above, so arrow keys are not handled twice. */}
      {!showPlaceholder && (
        <dialog
          ref={dialogRef}
          aria-label="Image viewer"
          onClose={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-white backdrop:bg-black/90"
        >
          {open && (
            <div
              onClick={(event) => {
                // A click on the dark area (not on the image or a button) closes the viewer
                if (event.target === event.currentTarget) setOpen(false)
              }}
              className="flex min-h-full w-full flex-col items-center justify-center gap-4 p-4"
            >
              <div className="flex w-full max-w-5xl items-center justify-between gap-3">
                <p className="text-sm text-white/80" aria-live="polite">
                  {count > 1 ? `Image ${index + 1} of ${count}` : current.alt}
                </p>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Close
                </button>
              </div>

              <div className="relative flex max-w-full items-center justify-center">
                <ZoomableImage key={current.id} image={current} />

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous image"
                      className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next image"
                      className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <ChevronRight className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <p className="text-xs text-white/60">
                Click the image to zoom.{count > 1 ? ' Use the arrow keys to browse.' : ''} Press Esc to
                close.
              </p>
            </div>
          )}
        </dialog>
      )}
    </>
  )
}

export default MachineGallery;

import { parseGIF, decompressFrames } from 'gifuct-js'
import type { ParsedFrame } from 'gifuct-js'
import { useEffect, useRef } from 'react'

type Props = {
  src: string
  className?: string
  /** CSS size; canvas scales from GIF logical dimensions */
  displaySize: number
}

/**
 * Decodes the GIF, plays all frames once on a canvas, then leaves the last frame visible (no loop).
 */
export function CheckGifOnce({ src, className, displaySize }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const tempCanvas = document.createElement('canvas')
    const gifCanvasEl = document.createElement('canvas')

    ;(async () => {
      const patchMaybe = tempCanvas.getContext('2d')
      const compositeMaybe = gifCanvasEl.getContext('2d')
      const displayMaybe = canvas.getContext('2d')
      if (!patchMaybe || !compositeMaybe || !displayMaybe) return
      const patchCtx: CanvasRenderingContext2D = patchMaybe
      const compositeCtx: CanvasRenderingContext2D = compositeMaybe
      const displayCtx: CanvasRenderingContext2D = displayMaybe

      const response = await fetch(src)
      const buffer = await response.arrayBuffer()
      const gif = parseGIF(buffer)
      const frames = decompressFrames(gif, true)
      if (cancelled || frames.length === 0) return

      let frameImageData: ImageData | null = null

      function drawPatch(
        frame: ParsedFrame,
        patch: CanvasRenderingContext2D,
        composite: CanvasRenderingContext2D,
      ) {
        const dims = frame.dims
        if (
          !frameImageData ||
          frameImageData.width !== dims.width ||
          frameImageData.height !== dims.height
        ) {
          tempCanvas.width = dims.width
          tempCanvas.height = dims.height
          frameImageData = patch.createImageData(dims.width, dims.height)
        }
        frameImageData.data.set(frame.patch)
        patch.putImageData(frameImageData, 0, 0)
        composite.drawImage(tempCanvas, dims.left, dims.top)
      }

      const w = gif.lsd.width
      const h = gif.lsd.height
      canvas.width = w
      canvas.height = h
      gifCanvasEl.width = w
      gifCanvasEl.height = h

      let frameIndex = 0

      function step() {
        if (cancelled || frameIndex >= frames.length) return

        const frame = frames[frameIndex]
        const t0 = performance.now()

        if (frame.disposalType === 2) {
          compositeCtx.clearRect(0, 0, w, h)
        }

        drawPatch(frame, patchCtx, compositeCtx)
        displayCtx.clearRect(0, 0, w, h)
        displayCtx.drawImage(gifCanvasEl, 0, 0)

        frameIndex += 1
        if (frameIndex >= frames.length) return

        const elapsed = performance.now() - t0
        const delay = Math.max(1, Math.floor(frame.delay - elapsed))
        timeoutId = setTimeout(step, delay)
      }

      step()
    })()

    return () => {
      cancelled = true
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [src])

  return (
    <canvas
      ref={canvasRef}
      role="presentation"
      aria-hidden
      className={className}
      style={{
        width: displaySize,
        height: displaySize,
        objectFit: 'contain',
      }}
    />
  )
}

import { create } from 'zustand'
import type { DesignParams, PatternType } from '../types'
import { THEMES } from '../themes/palettes'

export type ExportScale = 1 | 2 | 3 | 4
export type JpegQuality = 0.6 | 0.75 | 0.9 | 0.95

interface ExportOptions {
  transparentBg?: boolean
  scale?: ExportScale
  quality?: JpegQuality
}

interface DesignStore extends DesignParams {
  svgContent: string
  setParam: <K extends keyof DesignParams>(key: K, value: DesignParams[K]) => void
  setPattern: (p: PatternType) => void
  setTheme: (id: string) => void
  randomSeed: () => void
  setSvgContent: (s: string) => void
  exportSvg: (options?: ExportOptions) => void
  exportPng: (options?: ExportOptions) => void
  exportJpeg: (options?: ExportOptions) => void
  getSvgWithOptions: (options?: ExportOptions) => string
}

const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
}

const svgToCanvas = (
  svgContent: string,
  baseWidth: number,
  baseHeight: number,
  scale: ExportScale = 1,
  transparentBg: boolean = false,
  bgColor: string = '#030712'
): Promise<HTMLCanvasElement> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = baseWidth * scale
    canvas.height = baseHeight * scale
    const ctx = canvas.getContext('2d')!

    if (!transparentBg) {
      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    const img = new Image()
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

export const useDesignStore = create<DesignStore>((set, get) => ({
  pattern: 'spiral',
  seed: 42,
  iterations: 200,
  scale: 1.0,
  rotation: 0,
  strokeWidth: 1.5,
  opacity: 0.8,
  bgColor: '#030712',
  palette: THEMES[0].colors,
  width: 800,
  height: 1000,
  svgContent: '',
  setParam: (key, value) => set({ [key]: value } as any),
  setPattern: (p) => set({ pattern: p }),
  setTheme: (id) => {
    const theme = THEMES.find(t => t.id === id)
    if (theme) set({ palette: theme.colors })
  },
  randomSeed: () => set({ seed: Math.floor(Math.random() * 99999) }),
  setSvgContent: (s) => set({ svgContent: s }),
  getSvgWithOptions: (options?: ExportOptions) => {
    const { svgContent, bgColor, width, height } = get()
    if (options?.transparentBg) {
      const parser = new DOMParser()
      const doc = parser.parseFromString(svgContent, 'image/svg+xml')
      const svgEl = doc.documentElement
      const rects = svgEl.querySelectorAll('rect')
      rects.forEach((rect) => {
        if (rect.getAttribute('width') === String(width) &&
            rect.getAttribute('height') === String(height)) {
          rect.remove()
        }
      })
      return new XMLSerializer().serializeToString(doc)
    }
    return svgContent
  },
  exportSvg: (options?: ExportOptions) => {
    const { seed } = get()
    const processedSvg = get().getSvgWithOptions(options)
    const blob = new Blob([processedSvg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const suffix = options?.transparentBg ? '-transparent' : ''
    triggerDownload(url, `art-${seed}${suffix}.svg`)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },
  exportPng: async (options?: ExportOptions) => {
    const { svgContent, width, height, bgColor, seed } = get()
    const scale = options?.scale ?? 1
    const transparentBg = options?.transparentBg ?? false
    const processedSvg = transparentBg ? get().getSvgWithOptions(options) : svgContent
    try {
      const canvas = await svgToCanvas(processedSvg, width, height, scale, transparentBg, bgColor)
      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const scaleSuffix = scale > 1 ? `@${scale}x` : ''
        const bgSuffix = transparentBg ? '-transparent' : ''
        triggerDownload(url, `art-${seed}${bgSuffix}${scaleSuffix}.png`)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }, 'image/png')
    } catch (e) {
      console.error('PNG export failed:', e)
    }
  },
  exportJpeg: async (options?: ExportOptions) => {
    const { svgContent, width, height, bgColor, seed } = get()
    const scale = options?.scale ?? 1
    const quality = options?.quality ?? 0.9
    try {
      const canvas = await svgToCanvas(svgContent, width, height, scale, false, bgColor)
      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const scaleSuffix = scale > 1 ? `@${scale}x` : ''
        const qSuffix = quality >= 0.9 ? '-high' : quality >= 0.75 ? '-med' : '-low'
        triggerDownload(url, `art-${seed}${qSuffix}${scaleSuffix}.jpg`)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }, 'image/jpeg', quality)
    } catch (e) {
      console.error('JPEG export failed:', e)
    }
  },
}))

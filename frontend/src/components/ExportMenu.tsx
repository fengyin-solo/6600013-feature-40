import { useState, useRef, useEffect } from 'react'
import { useDesignStore } from '../store/design'
import type { ExportScale, JpegQuality } from '../store/design'

type ExportItem = {
  label: string
  desc?: string
  icon: string
  onClick: () => void
  highlight?: boolean
}

type ExportGroup = {
  title: string
  subtitle?: string
  items: ExportItem[]
}

export default function ExportMenu() {
  const store = useDesignStore()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const quickPng = () => store.exportPng({ scale: 1 })
  const quickSvg = () => store.exportSvg()

  const groups: ExportGroup[] = [
    {
      title: '矢量格式',
      subtitle: '无限缩放，适合印刷与编辑',
      items: [
        {
          label: 'SVG 标准',
          desc: `${store.width}×${store.height} · 含背景`,
          icon: '📐',
          onClick: () => store.exportSvg(),
          highlight: true,
        },
        {
          label: 'SVG 透明背景',
          desc: '移除背景色，可叠加使用',
          icon: '🔲',
          onClick: () => store.exportSvg({ transparentBg: true }),
        },
      ],
    },
    {
      title: 'PNG 位图 · 无损',
      subtitle: '按分辨率分级，支持透明背景',
      items: [
        {
          label: 'PNG 标准 1×',
          desc: `${store.width}×${store.height}px · 网页用`,
          icon: '🖼️',
          onClick: () => store.exportPng({ scale: 1 }),
          highlight: true,
        },
        {
          label: 'PNG 高清 2×',
          desc: `${store.width * 2}×${store.height * 2}px · 屏幕/分享`,
          icon: '✨',
          onClick: () => store.exportPng({ scale: 2 as ExportScale }),
        },
        {
          label: 'PNG 超清 3×',
          desc: `${store.width * 3}×${store.height * 3}px · 社交平台`,
          icon: '💎',
          onClick: () => store.exportPng({ scale: 3 as ExportScale }),
        },
        {
          label: 'PNG 印刷 4×',
          desc: `${store.width * 4}×${store.height * 4}px · 打印输出`,
          icon: '🖨️',
          onClick: () => store.exportPng({ scale: 4 as ExportScale }),
        },
        {
          label: 'PNG 透明 2×',
          desc: '高清 + 无背景',
          icon: '🎯',
          onClick: () => store.exportPng({ scale: 2 as ExportScale, transparentBg: true }),
        },
      ],
    },
    {
      title: 'JPEG 位图 · 压缩',
      subtitle: '体积小，适合分享和邮件',
      items: [
        {
          label: 'JPEG 高质量',
          desc: '95% 质量 · 视觉无损',
          icon: '🌟',
          onClick: () => store.exportJpeg({ scale: 2 as ExportScale, quality: 0.95 as JpegQuality }),
          highlight: true,
        },
        {
          label: 'JPEG 标准质量',
          desc: '90% 质量 · 均衡推荐',
          icon: '🖼️',
          onClick: () => store.exportJpeg({ scale: 2 as ExportScale, quality: 0.9 as JpegQuality }),
        },
        {
          label: 'JPEG 网络优化',
          desc: '75% 质量 · 更小体积',
          icon: '📦',
          onClick: () => store.exportJpeg({ scale: 1 as ExportScale, quality: 0.75 as JpegQuality }),
        },
      ],
    },
  ]

  return (
    <div ref={menuRef} className="relative">
      <div className="flex gap-2">
        <button
          onClick={quickPng}
          className="flex-1 py-2 bg-teal-600 hover:bg-teal-500 rounded text-sm font-medium transition-colors flex items-center justify-center gap-1 shadow-lg shadow-teal-900/30"
          title="快速导出 PNG"
        >
          <span>⬇</span>
          <span>PNG</span>
        </button>
        <button
          onClick={quickSvg}
          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm font-medium transition-colors flex items-center justify-center gap-1 shadow-lg shadow-indigo-900/30"
          title="快速导出 SVG"
        >
          <span>⬇</span>
          <span>SVG</span>
        </button>
        <button
          onClick={() => setOpen(!open)}
          className={`px-3 py-2 rounded text-sm font-medium transition-all border ${
            open
              ? 'bg-gray-600 border-gray-500 text-white'
              : 'bg-gray-700 hover:bg-gray-600 border-gray-600 text-gray-200'
          }`}
          title="更多导出选项"
        >
          <span className={`inline-block transition-transform ${open ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
      </div>

      {open && (
        <div className="absolute bottom-full mb-3 right-0 w-[340px] max-h-[70vh] overflow-y-auto bg-gray-800 border border-gray-600 rounded-xl shadow-2xl shadow-black/50 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="sticky top-0 bg-gray-800/95 backdrop-blur-sm px-4 py-3 border-b border-gray-700 rounded-t-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📤</span> 导出选项
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  画布尺寸：{store.width} × {store.height}
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-2 space-y-4">
            {groups.map((group, gi) => (
              <div key={gi}>
                <div className="px-2 pt-1 pb-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    {group.title}
                  </h4>
                  {group.subtitle && (
                    <p className="text-[10px] text-gray-500 mt-0.5">{group.subtitle}</p>
                  )}
                </div>
                <div className="space-y-1">
                  {group.items.map((item, ii) => (
                    <button
                      key={ii}
                      onClick={() => {
                        item.onClick()
                        setOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-start gap-3 group ${
                        item.highlight
                          ? 'bg-gray-700/60 hover:bg-gray-700 border border-transparent hover:border-indigo-500/40'
                          : 'hover:bg-gray-700/60 border border-transparent'
                      }`}
                    >
                      <span className="text-lg mt-0.5 flex-shrink-0">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium ${
                          item.highlight ? 'text-white' : 'text-gray-100'
                        } group-hover:text-white`}>
                          {item.label}
                          {item.highlight && (
                            <span className="ml-2 inline-block px-1.5 py-0.5 text-[9px] bg-indigo-500/30 text-indigo-300 rounded font-semibold uppercase tracking-wide align-middle">
                              推荐
                            </span>
                          )}
                        </div>
                        {item.desc && (
                          <div className="text-[11px] text-gray-400 mt-0.5 truncate">
                            {item.desc}
                          </div>
                        )}
                      </div>
                      <span className="text-gray-500 group-hover:text-gray-300 text-sm mt-1 transition-colors">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 bg-gray-800/95 backdrop-blur-sm px-4 py-2.5 border-t border-gray-700 rounded-b-xl">
            <div className="flex items-center justify-between text-[10px] text-gray-500">
              <span className="flex items-center gap-1">
                <span>💡</span>
                <span>快捷按钮位于上方，可一键快速导出</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

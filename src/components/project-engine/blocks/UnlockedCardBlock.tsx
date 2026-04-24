import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

interface UnlockedCardBlockProps {
  title?: string
  balance?: string
  total?: string
  progress?: number
  redeemed?: string
}

export function UnlockedCardBlock({
  title = 'Unlocked Balance',
  balance = '0',
  total,
  progress = 0,
  redeemed,
}: UnlockedCardBlockProps) {
  const { t } = useTranslation()
  const clampedProgress = Math.max(0, Math.min(100, progress))
  const paddingPx = 2
  const dotSizePx = 12
  const dotRadiusPx = dotSizePx / 2
  const dotLeft = useMemo(
    () =>
      clampedProgress === 0
        ? `${paddingPx + dotRadiusPx}px`
        : `calc(${clampedProgress}% - ${paddingPx + dotRadiusPx}px)`,
    [clampedProgress, paddingPx, dotRadiusPx],
  )

  return (
    <div className="w-full px-6 mb-8">
      <div className="bg-[#1a1626] rounded-3xl p-6 border border-white/5 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <span className="text-white/60 text-sm font-medium">{t(title)}</span>
          <span className="text-yellow-400 font-bold text-lg text-right">
            {balance}
            {total ? ` / ${total}` : ''}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-4 bg-[#2d2442] rounded-full overflow-hidden relative mb-2 p-[2px]">
          <div
            className="absolute inset-0 h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"
            style={{ width: `${clampedProgress}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-200 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
            style={{ left: dotLeft }}
          />
        </div>

        {redeemed && (
          <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
            <span>{redeemed}</span>
          </div>
        )}
      </div>
    </div>
  )
}

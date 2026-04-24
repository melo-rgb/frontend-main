import { motion } from 'framer-motion'
import { useNavigate, useParams } from '@tanstack/react-router'
import { parseQuestIdFromSlug } from '@/lib/questSlug'
import { useTranslation } from 'react-i18next'
import { getAuthToken, redirectToLogin } from '@/api/client'
import { AnomeOnePrimaryButton } from './AnomeOnePrimaryButton'
import { AnomeOneSecondaryButton } from './AnomeOneSecondaryButton'

interface AnomeOneHeroBlockProps {
  title: string
  subtitle?: string
  middleText?: string
  highlightText?: string
  description?: string
  backgroundImage?: string
  buttons?: Array<{
    label: string
    action: string
    variant?: 'primary' | 'secondary'
  }>
  showUnlockedPanel?: boolean
  unlockedBalance?: string
  unlockedTotal?: string
  unlockedPercent?: number
  disableActions?: boolean
}

export const AnomeOneHeroBlock: React.FC<AnomeOneHeroBlockProps> = ({
  title,
  subtitle,
  middleText,
  highlightText,
  description,
  buttons,
  showUnlockedPanel,
  unlockedBalance,
  unlockedTotal,
  unlockedPercent,
  disableActions,
}) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { code, groupId } = useParams({ strict: false }) as {
    code?: string
    groupId?: string
  }
  const clampedUnlocked = Math.max(0, Math.min(100, unlockedPercent ?? 0))
  const paddingPx = 2
  const dotSizePx = 12
  const dotRadiusPx = dotSizePx / 2
  const dotLeft =
    clampedUnlocked === 0
      ? `${paddingPx + dotRadiusPx}px`
      : `calc(${clampedUnlocked}% - ${paddingPx + dotRadiusPx}px)`
  const parsedQuestId =
    code && code.startsWith('template-') ? code : parseQuestIdFromSlug(code)

  const handleAction = (action: string) => {
    if (disableActions) return
    if (!getAuthToken()) {
      redirectToLogin()
      return
    }
    if (action === 'claim') {
      if (groupId) {
        navigate({ to: `/quest/template-2/${groupId}/claim` })
      } else {
        navigate({ to: `/quest/${code || parsedQuestId || 'anome-one'}/claim` })
      }
    } else if (action === 'invite') {
      navigate({
        to: '.',
        search: { tab: 'frens' },
        replace: true,
      }).catch(() => {})
    }
  }

  return (
    <div className="relative text-left pt-2 pb-14 px-6">
      {/* Treasure chest background */}
      <img
        src="/projects-assets/anome/assets/hero-bg.svg"
        alt=""
        className="absolute right-[28px] top-[-36px] w-[90%] max-w-[600px] pointer-events-none"
      />

      {subtitle && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="relative z-10 text-[#9CA3AF] font-bold uppercase tracking-wider text-[16px] mb-2"
        >
          {subtitle}
        </motion.div>
      )}

      {title && (
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="relative z-10 text-3xl font-black text-white mb-2 drop-shadow-md"
        >
          {title}
        </motion.h1>
      )}

      {middleText && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          className="relative z-10 mt-6 text-[16px] text-[#9CA3AF] mb-2 font-semibold"
        >
          {t(middleText)}
        </motion.div>
      )}

      {highlightText && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="relative z-10 flex items-baseline gap-3"
        >
          <span
            className="text-[80px] leading-none font-black text-[#FBBF24] drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {highlightText}
          </span>
          {description && (
            <span className="text-[#9CA3AF] text-[16px] font-semibold relative top-[22px] left-[-28px]">
              {t(description)}
            </span>
          )}
        </motion.div>
      )}

      {/* If no highlightText but has description, show it standalone */}
      {!highlightText && description && (
        <p className="text-[#9CA3AF] text-[16px] mb-8 whitespace-pre-line">
          {t(description)}
        </p>
      )}

      {showUnlockedPanel ? (
        <div className="relative z-10 mt-16">
          <div className="mb-8 w-[90%] mx-auto">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[#9CA3AF] text-sm font-medium">
                {t('Unlocked')}
              </span>
              <span
                className="text-[#FBBF24] font-bold text-lg"
                style={{ textShadow: '0px 0px 4.86px rgba(251, 191, 36, 0.7)' }}
              >
                {unlockedBalance || '0'} / {unlockedTotal || '-'}
              </span>
            </div>

            <div className="h-4 bg-[#2d2442] rounded-full overflow-hidden relative p-[2px]">
              <div
                className="absolute inset-0 h-full bg-linear-to-r from-yellow-500 to-yellow-300 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                style={{ width: `${clampedUnlocked}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-200 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                style={{ left: dotLeft }}
              />
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              document.getElementById('group-departure')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="mx-auto mt-4 flex items-center justify-center gap-2 cursor-pointer group w-full"
          >
            <span className="text-[13px] text-[#c4b5fd] group-hover:text-[#ddd6fe] transition-colors">
              {t('Complete tasks to unlock your full rewards')}
            </span>
            <motion.svg
              animate={{ y: [0, 3, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="group-hover:stroke-[#c4b5fd] transition-colors"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </motion.svg>
          </motion.div>
        </div>
      ) : (
        buttons && (
          <div className="flex flex-col gap-3 mt-6">
            {buttons.map((btn, idx) =>
              btn.variant === 'primary' ? (
                <AnomeOnePrimaryButton
                  key={idx}
                  onClick={() => handleAction(btn.action)}
                >
                  {btn.label}
                </AnomeOnePrimaryButton>
              ) : (
                <AnomeOneSecondaryButton
                  key={idx}
                  onClick={() => handleAction(btn.action)}
                >
                  {btn.label}
                </AnomeOneSecondaryButton>
              ),
            )}
          </div>
        )
      )}
    </div>
  )
}

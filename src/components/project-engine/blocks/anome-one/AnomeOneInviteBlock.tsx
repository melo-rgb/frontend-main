import { Copy } from 'lucide-react'
import { motion } from 'framer-motion'
import { toastManager } from '@/components/ui/toast'
import { slugifyQuestName } from '@/lib/questSlug'
import { useTranslation } from 'react-i18next'
import { AnomeOnePrimaryButton } from './AnomeOnePrimaryButton'

interface Props {
  title: string
  description: string
  referralCode: string
  buttonText: string
  onInvite?: string
  inviteName?: string
  inviteGroupCode?: string | number
}

export const AnomeOneInviteBlock: React.FC<Props> = ({
  title,
  description,
  referralCode,
  buttonText,
  inviteName,
  inviteGroupCode,
}) => {
  const { t } = useTranslation()
  const hasReferralCode = Boolean(String(referralCode || '').trim())
  const displayReferralCode = hasReferralCode ? referralCode : '*****'

  const handleCopy = () => {
    if (!hasReferralCode) return
    navigator.clipboard.writeText(referralCode)
    toastManager.add({
      title: t('Success'),
      description: t('Referral code copied!'),
    })
  }

  const handleInvite = async () => {
    if (typeof window === 'undefined') return
    if (!hasReferralCode) {
      try {
        await navigator.clipboard.writeText(window.location.href)
        toastManager.add({
          title: t('Success'),
          description: t('Invite link copied!'),
        })
      } catch {
        toastManager.add({
          title: t('Error'),
          description: t('Failed to copy invite link.'),
        })
      }
      return
    }
    const origin = window.location.origin
    const safeName = slugifyQuestName(inviteName || '')
    const groupCode = inviteGroupCode ? String(inviteGroupCode) : ''
    const inviteCode = referralCode || ''
    if (!groupCode || !inviteCode) {
      toastManager.add({
        title: t('Error'),
        description: t('Invite link is not available yet.'),
      })
      return
    }
    const slug = safeName ? `${safeName}-${groupCode}` : groupCode
    const url = `${origin}/quest/${slug}?invitecode=${encodeURIComponent(inviteCode)}`
    try {
      await navigator.clipboard.writeText(url)
      toastManager.add({
        title: t('Success'),
        description: t('Invite link copied!'),
      })
    } catch {
      toastManager.add({
        title: t('Error'),
        description: t('Failed to copy invite link.'),
      })
    }
  }

  return (
    <div className="px-6 mb-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-[2rem] border border-[#a74bf9]/25 bg-[var(--pj-card-bg)]"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#a74bf9]/10 to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-[#a74bf9] shadow-[0_0_20px_rgba(167,75,249,0.45)]" />

        <div className="relative z-10 p-6 flex flex-col items-center text-center">
          <h2 className="text-2xl font-black font-unbounded text-[var(--pj-text)] mb-2 tracking-tight">
            {t(title)}
          </h2>
          <p className="text-sm text-[var(--pj-text-muted)] mb-6 font-medium">
            {t(description)}
          </p>

          {/* Code Box */}
          <div
            onClick={handleCopy}
            className="w-full flex items-center justify-between bg-[var(--pj-secondary)]/55 border border-[color:var(--pj-text-muted)]/25 rounded-xl px-4 py-3 mb-6 cursor-pointer hover:bg-[var(--pj-secondary)]/75 transition-colors group"
          >
            <span className="font-mono font-bold text-lg text-[var(--pj-text)] tracking-wider truncate max-w-[calc(100%-28px)]">
              {displayReferralCode}
            </span>
            <Copy className="w-5 h-5 text-[#a74bf9] group-hover:opacity-80 transition-colors" />
          </div>

          <AnomeOnePrimaryButton onClick={handleInvite}>
            {t(buttonText)}
          </AnomeOnePrimaryButton>
        </div>
      </motion.div>
    </div>
  )
}

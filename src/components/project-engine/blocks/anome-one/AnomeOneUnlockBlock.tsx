import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

interface AnomeOneUnlockBlockProps {
  title?: string
  targetAmount: string
  message: string
  progress?: number
  image?: string
}

export const AnomeOneUnlockBlock: React.FC<AnomeOneUnlockBlockProps> = ({
  title,
  targetAmount,
  message,
  progress = 10,
  image: _image,
}) => {
  const { t } = useTranslation()

  return (
    <div className="mx-4 mt-16 mb-8 relative">
      {/* Gradient background */}
      <img
        src="/projects-assets/anome/assets/unlockblock-gradient-bg.png"
        alt=""
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1147px] max-w-none pointer-events-none z-[-1]"
      />
      <div className="w-full rounded-[32px] border-2 border-dashed border-[#a74bf9]/40 bg-[#130f1f] overflow-hidden relative z-10 shadow-[0_4px_24px_rgba(17,24,39,0.08)]">
        <div className="flex flex-col items-center justify-center text-center p-8">
          {/* Lock icon */}
          <div className="mb-4 relative">
            <div className="absolute inset-0 bg-yellow-500 blur-xl opacity-30 rounded-full" />
            <img
              src="/projects-assets/anome/assets/footercard-icon.svg"
              alt=""
              className="w-12\.5 h-12\.5 relative z-10"
            />
          </div>

          {/* Text */}
          <h3 className="text-xl font-bold font-unbounded text-[#fbbf24] mb-1">
            {t(title || `Unlock ${targetAmount}`)}
          </h3>
          <p className="text-[#9ca3af] text-sm font-medium mb-6">
            {t(message)}
          </p>

          {/* Progress Bar */}
          <div className="w-full h-8 bg-[#1e1b2e] rounded-full relative p-1">
            <div className="relative w-full h-full">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="absolute left-0 top-0 bottom-0 bg-linear-to-r from-yellow-500/20 to-yellow-500/50 rounded-full"
              />
              <motion.div
                initial={{ left: 0 }}
                animate={{ left: `${progress}%` }}
                className="absolute top-0 bottom-0 w-8 h-6 bg-linear-to-b from-yellow-300 to-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)] -ml-4"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

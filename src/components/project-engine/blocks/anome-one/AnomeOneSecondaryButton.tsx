import { motion } from 'framer-motion'

interface AnomeOneSecondaryButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

export const AnomeOneSecondaryButton: React.FC<AnomeOneSecondaryButtonProps> = ({
  children,
  onClick,
  className = '',
}) => {
  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`relative h-[52px] rounded-[87px] p-[2px] cursor-pointer ${className}`}
      style={{
        touchAction: 'pan-y',
        background:
          'radial-gradient(80% 120% at 50% -30%, #FFFFFF 0%, #7748F0 100%)',
        boxShadow: 'inset 0px 0px 9.7px #000000',
      }}
    >
      <div
        className="w-full h-full rounded-[87px] flex items-center justify-center px-6 font-black text-sm tracking-wider text-white whitespace-nowrap"
        style={{
          background:
            'radial-gradient(50% 50% at 50% 50%, #29233C 0%, #0F0822 100%)',
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}

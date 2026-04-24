import { motion } from 'framer-motion'

interface AnomeOnePrimaryButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

export const AnomeOnePrimaryButton: React.FC<AnomeOnePrimaryButtonProps> = ({
  children,
  onClick,
  className = '',
}) => {
  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`relative w-full h-[52px] rounded-[87px] p-[2px] cursor-pointer ${className}`}
      style={{
        touchAction: 'pan-y',
        background:
          'radial-gradient(80% 120% at 50% -30%, #FFFFFF 0%, #7748F0 100%)',
        boxShadow: 'inset 0px 0px 9.7px #FFFFFF',
      }}
    >
      <div
        className="w-full h-full rounded-[87px] flex items-center justify-center font-black text-sm tracking-wider text-white whitespace-nowrap"
        style={{
          background:
            'radial-gradient(121.05% 121.05% at 42.8% 0%, #4500F2 0%, #A164FA 100%)',
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}

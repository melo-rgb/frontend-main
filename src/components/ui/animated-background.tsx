import { motion, useScroll, useTransform } from 'framer-motion';

interface AnimatedBackgroundProps {
  backgroundImage?: string;
  enableScrollRotation?: boolean;
  imageScale?: number;
  imageY?: number;
}

export function AnimatedBackground({
  backgroundImage = "/login-bg.jpeg",
  enableScrollRotation = false,
  imageScale = 1.25,
  imageY = -50,
}: AnimatedBackgroundProps) {
  const { scrollYProgress } = useScroll();

  // Map scroll progress (0 to 1) to rotation (-3deg to 3deg)
  // This runs on the compositor thread where possible for smoother performance
  const rotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background flex justify-center items-start">
      {/* Static Background Image - Z-Index 0 (Bottom) */}
      <div className="relative z-0 w-full h-full flex justify-center items-start">
        <motion.img
          src={backgroundImage}
          alt="Background"
          className="w-full h-full object-cover object-center opacity-100 will-change-transform"
          style={{
            scale: imageScale,
            originY: 0,
            originX: 0.5,
            y: imageY,
            rotate: enableScrollRotation ? rotate : 0,
          }}
        />
      </div>

      {/* Dynamic Mesh Gradient Container - Localized Area (Top Only) - Z-Index 10 (Overlay) */}
      <div className="absolute top-[-200px] left-0 right-0 h-[600px] opacity-60 dark:opacity-40 blur-[90px] saturate-150 pointer-events-none transform-gpu z-10">
        {/* Blob 1 - Top Left Accent */}
        <div className="absolute top-[10%] left-[10%] w-[350px] h-[350px] rounded-full bg-purple-400/40 dark:bg-purple-900/40 mix-blend-multiply dark:mix-blend-screen animate-blob" />

        {/* Blob 2 - Top Right Accent */}
        <div className="absolute top-[10%] right-[10%] w-[350px] h-[350px] rounded-full bg-blue-400/40 dark:bg-blue-900/40 mix-blend-multiply dark:mix-blend-screen animate-blob animation-delay-2000" />

        {/* Blob 3 - Center Glow */}
        <div className="absolute top-[0%] left-[50%] -translate-x-1/2 w-[400px] h-[400px] rounded-full bg-emerald-400/30 dark:bg-emerald-900/30 mix-blend-multiply dark:mix-blend-screen animate-blob animation-delay-4000" />
      </div>
    </div>
  );
}

import { AnimatePresence, motion } from "motion/react";
import { Sparkles, X } from "lucide-react";
import { ButterflyLogo } from "./ButterflyLogo";

interface CompletionCelebrationModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  onClose: () => void;
}

const FLYING_BUTTERFLIES = [
  { id: 1, startX: -72, endX: -120, delay: 0.0, scale: 0.85, color: "#7C5CFF" },
  { id: 2, startX: -36, endX: -65, delay: 0.08, scale: 1.0, color: "#9C84FF" },
  { id: 3, startX: 0, endX: -12, delay: 0.04, scale: 0.9, color: "#FF9EC7" },
  { id: 4, startX: 28, endX: 54, delay: 0.12, scale: 0.95, color: "#7C5CFF" },
  { id: 5, startX: 68, endX: 112, delay: 0.06, scale: 0.8, color: "#5FB4FF" },
  { id: 6, startX: -16, endX: 28, delay: 0.16, scale: 0.75, color: "#2EC486" },
  { id: 7, startX: 48, endX: 82, delay: 0.2, scale: 0.85, color: "#FF9E6D" },
];

export function CompletionCelebrationModal({
  open,
  title,
  subtitle,
  onClose,
}: CompletionCelebrationModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-[#18182B]/28 backdrop-blur-[3px] flex items-center justify-center p-5 overflow-hidden"
          onClick={onClose}
        >
          {/* 7 Animated Butterflies Flying Up and Away */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            {FLYING_BUTTERFLIES.map((bf) => (
              <motion.svg
                key={bf.id}
                viewBox="0 0 32 26"
                className="absolute w-7 h-6"
                initial={{ x: bf.startX, y: 30, opacity: 0, scale: bf.scale * 0.6 }}
                animate={{
                  x: [bf.startX, bf.endX],
                  y: [30, -240],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, bf.id % 2 === 0 ? 16 : -16],
                  scale: [bf.scale * 0.8, bf.scale * 1.1],
                }}
                transition={{
                  duration: 1.85,
                  delay: bf.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <g className="origin-center animate-wing-flap-fast">
                  <path
                    d="M15 12C12 4 3 3 2 9C1 14 7 17 14 15Z"
                    fill={bf.color}
                  />
                  <path
                    d="M17 12C20 4 29 3 30 9C31 14 25 17 18 15Z"
                    fill={bf.color}
                  />
                  <path
                    d="M14 16C9 17 6 22 8 24C10 26 13 22 15 18Z"
                    fill={bf.color}
                    opacity="0.8"
                  />
                  <path
                    d="M18 16C23 17 26 22 24 24C22 26 19 22 17 18Z"
                    fill={bf.color}
                    opacity="0.8"
                  />
                </g>
                <rect x="15" y="7" width="2" height="13" rx="1" fill="#35296E" />
              </motion.svg>
            ))}
          </div>

          {/* Congratulations Card */}
          <motion.div
            initial={{ scale: 0.9, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 10, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[380px] bg-white rounded-[28px] p-6 text-center shadow-[0_26px_65px_rgba(42,30,104,0.28)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close celebration"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#F5F4FA] text-[#6B6A84] flex items-center justify-center hover:bg-[#ECE9F9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#F1ECFF] via-[#EDF5FF] to-[#FFF0E7] flex items-center justify-center shadow-sm mb-4">
              <ButterflyLogo size="lg" />
            </div>

            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#7C5CFF] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Session Complete</span>
            </div>

            <h3 className="text-[22px] font-extrabold text-[#18182B] tracking-tight">
              Congratulations!
            </h3>
            <p className="text-[14px] font-semibold text-[#4B3B96] mt-1">
              {title}
            </p>
            <p className="text-[13.5px] leading-relaxed text-[#6E6D89] mt-2">
              {subtitle}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full min-h-[46px] rounded-2xl aurora-btn-primary font-semibold text-[14px] active:scale-[0.98] transition-all cursor-pointer"
            >
              Keep Going
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

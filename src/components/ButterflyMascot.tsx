import { motion, AnimatePresence } from "motion/react";

export function ButterflyMascot() {
  return (
    <div
      className="relative w-[106px] h-[112px] shrink-0 rounded-[26px] p-1.5 flex items-center justify-center select-none shadow-[inset_0_2px_12px_rgba(255,255,255,0.92),0_10px_24px_-10px_rgba(124,92,255,0.26)] ring-1 ring-[#DDD5FC]"
      style={{
        background:
          "linear-gradient(145deg, #EAE3FF 0%, #E7F1FF 48%, #FCECF6 78%, #FFF0E6 100%)",
      }}
      aria-hidden="true"
    >
      {/* Subtle soft shadow under butterfly */}
      <div className="absolute bottom-2.5 w-14 h-3 rounded-full bg-[#684EE6]/20 blur-[4px]" />

      <svg
        viewBox="0 0 120 116"
        className="w-full h-full animate-float-gentle drop-shadow-[0_8px_16px_rgba(92,72,175,0.26)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mascotUpperWing" x1="12" y1="14" x2="108" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C4B4FF" />
            <stop offset="35%" stopColor="#9B82FF" />
            <stop offset="72%" stopColor="#7C5CFF" />
            <stop offset="100%" stopColor="#6544EA" />
          </linearGradient>
          <linearGradient id="mascotLowerWing" x1="20" y1="54" x2="100" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E4DCFF" />
            <stop offset="45%" stopColor="#B8A5FF" />
            <stop offset="80%" stopColor="#8E73FF" />
            <stop offset="100%" stopColor="#7656FA" />
          </linearGradient>
          <linearGradient id="mascotBody" x1="60" y1="30" x2="60" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4E3F99" />
            <stop offset="100%" stopColor="#35296E" />
          </linearGradient>
        </defs>

        {/* Animated Wings Group */}
        <g className="origin-center animate-wing-flap-slow">
          {/* Left Upper Wing */}
          <path
            d="M55 52C44 21 16 14 11 31C6 47 22 61 52 58Z"
            fill="url(#mascotUpperWing)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          {/* Right Upper Wing */}
          <path
            d="M65 52C76 21 104 14 109 31C114 47 98 61 68 58Z"
            fill="url(#mascotUpperWing)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {/* Wing Soft Aurora Spots */}
          <circle cx="29" cy="36" r="7.5" fill="#FFFFFF" opacity="0.28" />
          <circle cx="91" cy="36" r="7.5" fill="#FFFFFF" opacity="0.28" />
          <circle cx="23" cy="46" r="3.5" fill="#FFD9C8" opacity="0.7" />
          <circle cx="97" cy="46" r="3.5" fill="#FFD9C8" opacity="0.7" />

          {/* Left Lower Wing */}
          <path
            d="M53 59C34 61 19 73 24 88C29 101 47 94 55 72Z"
            fill="url(#mascotLowerWing)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          {/* Right Lower Wing */}
          <path
            d="M67 59C86 61 101 73 96 88C91 101 73 94 65 72Z"
            fill="url(#mascotLowerWing)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <circle cx="36" cy="79" r="4" fill="#FFFFFF" opacity="0.32" />
          <circle cx="84" cy="79" r="4" fill="#FFFFFF" opacity="0.32" />
        </g>

        {/* Cute Antennae */}
        <path
          d="M56 33C52 22 46 18 42 18"
          stroke="#5A49A8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M64 33C68 22 74 18 78 18"
          stroke="#5A49A8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="41" cy="18" r="3.6" fill="#FF9EC7" />
        <circle cx="79" cy="18" r="3.6" fill="#8CD8FF" />

        {/* Body */}
        <rect
          x="52"
          y="46"
          width="16"
          height="42"
          rx="8"
          fill="url(#mascotBody)"
        />
        {/* Tummy highlight */}
        <ellipse cx="60" cy="69" rx="4.5" ry="10" fill="#7D6BF0" opacity="0.45" />

        {/* Friendly Smiling Head */}
        <circle cx="60" cy="40" r="12" fill="url(#mascotBody)" />
        {/* Cute Eyes */}
        <circle cx="55.5" cy="39" r="2.2" fill="#FFFFFF" />
        <circle cx="64.5" cy="39" r="2.2" fill="#FFFFFF" />
        <circle cx="56.1" cy="38.4" r="0.8" fill="#35296E" />
        <circle cx="65.1" cy="38.4" r="0.8" fill="#35296E" />
        {/* Rosy Cheeks */}
        <circle cx="52.5" cy="42.5" r="2" fill="#FFA6C9" opacity="0.7" />
        <circle cx="67.5" cy="42.5" r="2" fill="#FFA6C9" opacity="0.7" />
        {/* Happy Smile */}
        <path
          d="M56.5 43.2C58 45.4 62 45.4 63.5 43.2"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function GoalMetamorphosisBanner({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: "auto", marginTop: 12 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden"
        >
          <div className="rounded-2xl bg-gradient-to-r from-[#F2EEFF] via-[#EEF6FF] to-[#FFF2EA] px-3.5 py-2.5 flex items-center justify-between gap-2 ring-1 ring-[#DFD7FE]">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* 3-stage Caterpillar -> Cocoon -> Butterfly mini sequence */}
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                {/* Stage 1: Caterpillar */}
                <motion.svg
                  viewBox="0 0 28 16"
                  className="w-6 h-3.5"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: [0.85, 1.05, 0.9], opacity: 1 }}
                  transition={{ duration: 1.2, repeat: Infinity, repeatType: "reverse" }}
                >
                  <circle cx="6" cy="9" r="3.5" fill="#2EC486" />
                  <circle cx="12" cy="8" r="3.5" fill="#4FD49D" />
                  <circle cx="18" cy="9" r="3.5" fill="#2EC486" />
                  <circle cx="23" cy="7.5" r="3.8" fill="#1FA970" />
                </motion.svg>
                <span className="text-[11px] text-[#8E8DA7] font-bold">→</span>
                {/* Stage 2: Cocoon */}
                <motion.svg
                  viewBox="0 0 16 20"
                  className="w-3.5 h-4.5"
                  animate={{ rotate: [-4, 4, -4] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                >
                  <ellipse cx="8" cy="10" rx="5.5" ry="8" fill="#B8A6FF" />
                  <path d="M4 8H12M4.5 12H11.5" stroke="#EFEAFF" strokeWidth="1.2" />
                </motion.svg>
                <span className="text-[11px] text-[#8E8DA7] font-bold">→</span>
                {/* Stage 3: Butterfly */}
                <motion.svg
                  viewBox="0 0 26 22"
                  className="w-6 h-5"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [0.95, 1.12, 0.95], y: [0, -2, 0], opacity: 1 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <path d="M12 10C9 3 2 2 2 7C2 11 6 13 11 12Z" fill="#7C5CFF" />
                  <path d="M14 10C17 3 24 2 24 7C24 11 20 13 15 12Z" fill="#7C5CFF" />
                  <path d="M11 13C7 14 5 18 7 20C9 21 11 18 12 15Z" fill="#A992FF" />
                  <path d="M15 13C19 14 21 18 19 20C17 21 15 18 14 15Z" fill="#A992FF" />
                  <rect x="12" y="6" width="2" height="11" rx="1" fill="#35296E" />
                </motion.svg>
              </div>
              <p className="text-[12px] font-semibold text-[#4B3B96] leading-snug">
                Goal 100% — You transformed today!
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

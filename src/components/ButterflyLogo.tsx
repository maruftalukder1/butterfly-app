import { useId } from "react";

interface ButterflyLogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_MAP = {
  xs: "w-5 h-5",
  sm: "w-7 h-7",
  md: "w-9 h-9",
  lg: "w-14 h-14",
  xl: "w-20 h-20",
};

export function ButterflyLogo({
  size = "md",
  className = "",
}: ButterflyLogoProps) {
  const uid = useId();
  const upperId = `bf-up-${uid}`;
  const lowerId = `bf-lo-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${SIZE_MAP[size]} shrink-0 drop-shadow-[0_4px_10px_rgba(124,92,255,0.24)] ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={upperId}
          x1="8"
          y1="10"
          x2="56"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#B9A6FF" />
          <stop offset="40%" stopColor="#947AFF" />
          <stop offset="75%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#6544EA" />
        </linearGradient>
        <linearGradient
          id={lowerId}
          x1="14"
          y1="30"
          x2="50"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#DCD1FF" />
          <stop offset="50%" stopColor="#B39FFF" />
          <stop offset="100%" stopColor="#7C5CFF" />
        </linearGradient>
      </defs>

      {/* Left Upper Geometric Wing */}
      <path
        d="M30 29C25 16 12 10 8 18C5 25 13 33 28 33Z"
        fill={`url(#${upperId})`}
      />
      {/* Right Upper Geometric Wing */}
      <path
        d="M34 29C39 16 52 10 56 18C59 25 51 33 36 33Z"
        fill={`url(#${upperId})`}
      />
      {/* Left Lower Wing */}
      <path
        d="M29 34C20 35 12 42 15 49C18 55 27 50 30 39Z"
        fill={`url(#${lowerId})`}
      />
      {/* Right Lower Wing */}
      <path
        d="M35 34C44 35 52 42 49 49C46 55 37 50 34 39Z"
        fill={`url(#${lowerId})`}
      />
      {/* Center Body */}
      <rect x="29.5" y="20" width="5" height="24" rx="2.5" fill="#413286" />
      {/* Subtle Antennae */}
      <path
        d="M30.5 21C28 16 25 14.5 23 14.5"
        stroke="#8B70FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M33.5 21C36 16 39 14.5 41 14.5"
        stroke="#8B70FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FlappingButterflyLoader({
  className = "",
}: {
  className?: string;
}) {
  const uid = useId();
  const upId = `bf-load-up-${uid}`;
  const loId = `bf-load-lo-${uid}`;

  return (
    <svg
      viewBox="0 0 48 40"
      className={`w-7 h-6 shrink-0 drop-shadow-[0_3px_8px_rgba(124,92,255,0.26)] ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={upId} x1="4" y1="6" x2="44" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8A4FF" />
          <stop offset="55%" stopColor="#8B6FFF" />
          <stop offset="100%" stopColor="#6D4BF2" />
        </linearGradient>
        <linearGradient id={loId} x1="8" y1="22" x2="40" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD2FF" />
          <stop offset="100%" stopColor="#947AFF" />
        </linearGradient>
      </defs>
      <g className="origin-center animate-wing-flap-fast">
        <path
          d="M22 20C18 9 7 6 5 13C3 19 10 25 21 24Z"
          fill={`url(#${upId})`}
        />
        <path
          d="M26 20C30 9 41 6 43 13C45 19 38 25 27 24Z"
          fill={`url(#${upId})`}
        />
        <path
          d="M21 24C14 25 9 31 12 35C15 39 20 34 22 27Z"
          fill={`url(#${loId})`}
        />
        <path
          d="M27 24C34 25 39 31 36 35C33 39 28 34 26 27Z"
          fill={`url(#${loId})`}
        />
      </g>
      <rect x="22.3" y="13" width="3.4" height="16" rx="1.7" fill="#3B2E7A" />
    </svg>
  );
}

export function SleepingButterfly({
  className = "",
}: {
  className?: string;
}) {
  const uid = useId();
  const sleepId = `bf-sleep-${uid}`;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 96 76"
        className="w-24 h-20 drop-shadow-[0_10px_18px_rgba(124,92,255,0.2)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={sleepId} x1="18" y1="16" x2="72" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D6CAFF" />
            <stop offset="50%" stopColor="#A690FF" />
            <stop offset="100%" stopColor="#7C5CFF" />
          </linearGradient>
        </defs>
        <ellipse cx="48" cy="60" rx="30" ry="7" fill="#EAE4FF" />
        <path
          d="M44 45C36 24 19 17 16 29C13 40 24 51 42 50Z"
          fill={`url(#${sleepId})`}
          opacity="0.94"
        />
        <path
          d="M52 45C60 24 77 17 80 29C83 40 72 51 54 50Z"
          fill={`url(#${sleepId})`}
          opacity="0.82"
        />
        <rect x="42" y="31" width="12" height="24" rx="6" fill="#46378D" />
        <circle cx="48" cy="29" r="8" fill="#5A49AD" />
        <path
          d="M43.5 29C44.5 30.2 46 30.2 46.8 29"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M49.2 29C50 30.2 51.5 30.2 52.5 29"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M66 15H72L66 21H72"
          stroke="#9B86FF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M75 9H79.5L75 13.5H79.5"
          stroke="#B9ABFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

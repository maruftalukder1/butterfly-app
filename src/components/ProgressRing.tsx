import { useEffect, useId, useState } from "react";

interface ProgressRingProps {
  percentage: number;
  color: string;
  gradientStart?: string;
  trackColor: string;
  size?: number;
  strokeWidth?: number;
}

export function ProgressRing({
  percentage,
  color,
  gradientStart,
  trackColor,
  size = 46,
  strokeWidth = 4.5,
}: ProgressRingProps) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const gradId = useId();

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setAnimatedPct(percentage);
    });
    return () => cancelAnimationFrame(raf);
  }, [percentage]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPct / 100) * circumference;

  const startColor = gradientStart ?? color;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 850ms cubic-bezier(0.16, 1, 0.3, 1)",
            filter: `drop-shadow(0 2px 4px ${color}33)`,
          }}
        />
      </svg>
      <span className="absolute text-[12px] font-bold text-[#1D1C36] tabular-nums">
        {percentage}%
      </span>
    </div>
  );
}

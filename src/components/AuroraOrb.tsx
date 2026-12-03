interface AuroraOrbProps {
  size?: "lg" | "sm";
  className?: string;
}

export function AuroraOrb({ size = "lg", className = "" }: AuroraOrbProps) {
  if (size === "sm") {
    return (
      <div
        className={`relative w-8 h-8 rounded-full shrink-0 overflow-hidden shadow-[0_6px_14px_-2px_rgba(124,92,255,0.3)] ${className}`}
        aria-hidden="true"
      >
        <div
          className="absolute -inset-1 animate-aurora-morph"
          style={{
            background:
              "linear-gradient(135deg, #B9E2FF 0%, #C6B6FF 36%, #F6BFE0 70%, #FFD9BF 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.78) 0%, rgba(190,224,255,0.22) 45%, rgba(255,255,255,0) 75%)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none rounded-full"
          style={{
            boxShadow:
              "inset 0 2px 5px rgba(255,255,255,0.75), inset 0 -3px 6px rgba(124,92,255,0.22)",
          }}
        />
        {/* Subtle mini butterfly silhouette */}
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 m-auto w-4 h-4 opacity-60"
          fill="#FFFFFF"
        >
          <path d="M11 11C9 6 4 5 3.5 9C3 12.5 6.5 14 10.5 13Z" />
          <path d="M13 11C15 6 20 5 20.5 9C21 12.5 17.5 14 13.5 13Z" />
          <path d="M10.8 13.5C8 14 6 17 7.5 19C9 20.5 10.8 18 11.4 15Z" />
          <path d="M13.2 13.5C16 14 18 17 16.5 19C15 20.5 13.2 18 12.6 15Z" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative aurora-orb-lg shrink-0 flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      {/* Gentle outer pastel aurora halo */}
      <div
        className="absolute -inset-5 rounded-full blur-2xl animate-aurora-pulse pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 35% 32%, rgba(173,219,255,0.52) 0%, rgba(191,168,255,0.44) 38%, rgba(249,187,221,0.38) 70%, rgba(255,217,188,0.28) 100%)",
        }}
      />

      {/* Core glass sphere */}
      <div className="relative w-full h-full rounded-full overflow-hidden shadow-[0_20px_48px_-12px_rgba(124,92,255,0.34),0_6px_18px_-4px_rgba(176,204,255,0.35),inset_0_4px_18px_rgba(255,255,255,0.85)]">
        {/* Smooth multi-stop pastel foundation */}
        <div
          className="absolute -inset-6 animate-aurora-morph"
          style={{
            background:
              "linear-gradient(135deg, #BFE5FF 0%, #C7BAFF 32%, #F5BFDF 68%, #FFDCBE 100%)",
          }}
        />

        {/* Soft feathered lavender-blue upper wash */}
        <div
          className="absolute inset-0 opacity-85 animate-aurora-pulse"
          style={{
            background:
              "radial-gradient(circle at 26% 24%, rgba(255,255,255,0.88) 0%, rgba(194,230,255,0.58) 28%, rgba(195,176,255,0.28) 58%, rgba(255,255,255,0) 84%)",
          }}
        />

        {/* Soft feathered rose-peach lower wash */}
        <div
          className="absolute inset-0 opacity-85"
          style={{
            background:
              "radial-gradient(circle at 76% 76%, rgba(255,210,178,0.82) 0%, rgba(246,178,216,0.44) 40%, rgba(190,170,255,0) 76%)",
          }}
        />

        {/* Delicate center violet luminance */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 52% 48%, rgba(176,154,255,0.45) 0%, rgba(176,154,255,0) 68%)",
          }}
        />

        {/* Subtle butterfly silhouette inside/over the aurora orb */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg
            viewBox="0 0 64 54"
            className="w-[45%] h-[39%] opacity-45 drop-shadow-[0_2px_12px_rgba(255,255,255,0.75)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M30 24C24 10 10 6 7 15C4 23 13 30 28 28Z"
              fill="#FFFFFF"
            />
            <path
              d="M34 24C40 10 54 6 57 15C60 23 51 30 36 28Z"
              fill="#FFFFFF"
            />
            <path
              d="M29 30C20 31 13 38 16 45C19 51 27 46 30 35Z"
              fill="#FFFFFF"
              opacity="0.9"
            />
            <path
              d="M35 30C44 31 51 38 48 45C45 51 37 46 34 35Z"
              fill="#FFFFFF"
              opacity="0.9"
            />
            <rect x="30.5" y="15" width="3" height="24" rx="1.5" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Inner luminous rim */}
        <div
          className="absolute inset-[2px] rounded-full pointer-events-none"
          style={{
            boxShadow:
              "inset 0 10px 24px rgba(255,255,255,0.88), inset 0 -10px 26px rgba(138,110,255,0.22)",
          }}
        />

        {/* Soft top-left glass reflection */}
        <div
          className="absolute top-[10%] left-[16%] w-[38%] h-[20%] rounded-full blur-[4px] opacity-65 -rotate-25 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
          }}
        />
      </div>
    </div>
  );
}

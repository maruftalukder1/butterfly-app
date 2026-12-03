import { useState } from "react";
import { USER_PROFILE } from "../types/chat";

interface AvatarProps {
  sizeClass?: string;
  className?: string;
  alt?: string;
}

export function Avatar({
  sizeClass = "w-11 h-11",
  className = "",
  alt = USER_PROFILE.name,
}: AvatarProps) {
  const [src, setSrc] = useState(USER_PROFILE.avatarUrl);
  const [failedAll, setFailedAll] = useState(false);

  if (failedAll) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#B79EFF] text-white font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-white shadow-sm ${className}`}
        aria-label={alt}
      >
        KW
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== USER_PROFILE.avatarFallbackUrl) {
          setSrc(USER_PROFILE.avatarFallbackUrl);
        } else {
          setFailedAll(true);
        }
      }}
      className={`${sizeClass} rounded-full object-cover shrink-0 ring-2 ring-white shadow-sm ${className}`}
    />
  );
}

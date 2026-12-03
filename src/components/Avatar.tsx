import { useEffect, useState } from "react";
import { USER_PROFILE } from "../types/app";

interface AvatarProps {
  src?: string;
  name?: string;
  sizeClass?: string;
  className?: string;
  alt?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  name = USER_PROFILE.name,
  sizeClass = "w-11 h-11",
  className = "",
  alt,
}: AvatarProps) {
  const customSrc = src?.trim() || "";
  const [imgSrc, setImgSrc] = useState<string>(
    customSrc || USER_PROFILE.avatarUrl
  );
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setImgSrc(customSrc || USER_PROFILE.avatarUrl);
    setFailedAll(false);
  }, [customSrc]);

  const resolvedAlt = alt || name || USER_PROFILE.name;

  if (failedAll) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#B79EFF] text-white font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-white shadow-sm ${className}`}
        aria-label={resolvedAlt}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={resolvedAlt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (
          imgSrc !== USER_PROFILE.avatarUrl &&
          customSrc &&
          imgSrc === customSrc
        ) {
          setImgSrc(USER_PROFILE.avatarUrl);
        } else if (imgSrc !== USER_PROFILE.avatarFallbackUrl) {
          setImgSrc(USER_PROFILE.avatarFallbackUrl);
        } else {
          setFailedAll(true);
        }
      }}
      className={`${sizeClass} rounded-full object-cover shrink-0 ring-2 ring-white shadow-sm ${className}`}
    />
  );
}

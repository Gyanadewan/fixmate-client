"use client";

import { useState } from "react";
import { FaImage } from "react-icons/fa6";

export default function ServiceImage({
  src,
  alt = "",
  className = "",
  iconClassName = "h-5 w-5",
}) {
  const [failedSrc, setFailedSrc] = useState("");

  const showImage = Boolean(src) && failedSrc !== src;

  if (!showImage) {
    return (
      <div
        className={`grid place-items-center bg-linear-to-br from-slate-100 to-slate-200 text-slate-400 ${className}`}
        aria-hidden="true"
      >
        <FaImage className={iconClassName} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- service photos are user-provided URLs or local previews
    <img
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      onLoad={() => setFailedSrc("")}
      className={`object-cover ${className}`}
    />
  );
}

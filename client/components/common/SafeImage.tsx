import { useState } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

export default function SafeImage({
  src,
  alt,
  className,
  fallbackSrc = "/placeholder.svg",
  ...rest
}: SafeImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={cn(className)}
      onError={() => setCurrentSrc(fallbackSrc)}
      {...rest}
    />
  );
}

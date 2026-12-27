import { ReactNode } from "react";
import Image, { ImageProps } from "next/image";

import "./zoom-image.scss";

type ZoomImageProps = Omit<ImageProps, "src"> & {
  src: string | null;
  children?: ReactNode;
};

export const ZoomImage = ({
  src,
  alt,
  className = "",
  children,
  ...imageProps
}: ZoomImageProps) => (
  <div className={`zoom-image ${className}`}>
    {src && (
      <Image
        {...imageProps}
        className="zoom-image__image"
        src={src}
        alt={alt}
      />
    )}
    {children}
  </div>
);

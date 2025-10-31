import React, { useState } from "react";
import { formatAuthors } from "../utils/format";

interface BookCoverProps {
  coverUrl?: string;
  title: string;
  authors: string[];
  fallbackColor?: "sage" | "burgundy" | "brown";
  className?: string;
}

export const BookCover: React.FC<BookCoverProps> = ({
  coverUrl,
  title,
  authors,
  fallbackColor = "brown",
  className = "",
}) => {
  const [imageStatus, setImageStatus] = useState<"loading" | "loaded" | "error">("loading");

  const gradientClasses =
    fallbackColor === "burgundy"
      ? "from-library-burgundy-600 to-library-burgundy-800"
      : fallbackColor === "sage"
        ? "from-library-sage-600 to-library-sage-800"
        : "from-library-brown-600 to-library-brown-800";

  const fallbackContent = (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-4 text-center ${gradientClasses}`}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-white/20" />
      <div className="flex flex-col items-center space-y-2">
        <h3 className="line-clamp-4 font-serif text-sm leading-tight font-bold text-white/95">
          {title}
        </h3>
        <p className="line-clamp-2 text-[10px] text-white/80 italic">by {formatAuthors(authors)}</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10" />
    </div>
  );

  return (
    <div
      className={`aspect-[2/3] w-full overflow-hidden rounded-md shadow-sm transition-all duration-300 group-hover:shadow-md ${className} relative`}
    >
      {/* Fallback is always there behind or as primary */}
      {fallbackContent}

      {/* Actual image layer */}
      {coverUrl && imageStatus !== "error" && (
        <img
          src={coverUrl}
          alt={`Cover of ${title}`}
          onLoad={() => setImageStatus("loaded")}
          onError={() => setImageStatus("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${
            imageStatus === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
};

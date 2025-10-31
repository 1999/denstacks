import React from "react";

interface BookSpineProps {
  coverUrl?: string;
  fallbackColor?: string;
}

export const BookSpine: React.FC<BookSpineProps> = ({ coverUrl, fallbackColor = "sage" }) => {
  if (coverUrl) {
    return (
      <div
        className="absolute top-0 bottom-0 left-0 w-2 bg-cover bg-no-repeat transition-all duration-300 ease-out group-hover:w-8"
        style={{
          backgroundImage: `url(${coverUrl})`,
          backgroundPosition: "right center",
          // Warmer filter to match cream/sage palette
          filter: "sepia(0.2) saturate(0.6) contrast(1.1)",
        }}
      />
    );
  }

  // Fallback gradients based on the color theme
  const gradientClasses =
    fallbackColor === "burgundy"
      ? "from-library-burgundy-600 via-library-burgundy-700 to-library-burgundy-800"
      : fallbackColor === "sage"
        ? "from-library-sage-600 via-library-sage-700 to-library-sage-800"
        : "from-library-brown-600 via-library-brown-700 to-library-brown-800";

  return (
    <div
      className={`absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b transition-all duration-300 ease-out group-hover:w-8 ${gradientClasses}`}
    />
  );
};

import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

interface AnnouncementBannerProps {
  children: React.ReactNode;
  onClose: () => void;
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ children, onClose }) => {
  return (
    <div className="bg-library-burgundy-600 text-library-cream-50 w-full px-4 py-3">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex-1 text-sm md:text-base">{children}</div>
        <button
          onClick={onClose}
          className="text-library-cream-50 hover:text-library-cream-200 focus:ring-library-cream-300 ml-4 flex-shrink-0 rounded focus:ring-2 focus:outline-none"
          aria-label="Close announcement"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

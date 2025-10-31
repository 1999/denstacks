import React from "react";
import { ListBulletIcon, Squares2X2Icon } from "@heroicons/react/24/outline";

export type ViewMode = "list" | "grid";

interface ViewToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  className?: string;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ mode, onModeChange, className = "" }) => {
  return (
    <div className={`flex items-center space-x-1 rounded-lg bg-gray-100 p-1 ${className}`}>
      <button
        onClick={() => onModeChange("list")}
        className={`flex items-center rounded-md px-2 py-1.5 transition-all duration-200 ${
          mode === "list"
            ? "text-library-burgundy-700 bg-white shadow-sm"
            : "text-gray-500 hover:bg-gray-200 hover:text-gray-700"
        }`}
        aria-label="List View"
        title="List View"
      >
        <ListBulletIcon className="h-5 w-5" />
      </button>
      <button
        onClick={() => onModeChange("grid")}
        className={`flex items-center rounded-md px-2 py-1.5 transition-all duration-200 ${
          mode === "grid"
            ? "text-library-burgundy-700 bg-white shadow-sm"
            : "text-gray-500 hover:bg-gray-200 hover:text-gray-700"
        }`}
        aria-label="Grid View"
        title="Grid View"
      >
        <Squares2X2Icon className="h-5 w-5" />
      </button>
    </div>
  );
};

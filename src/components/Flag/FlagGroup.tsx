import React, { useContext, useEffect } from "react";
import { FlagContext } from "../../contexts/FlagContext";
import { useLocation } from "react-router-dom";
import { Flag } from "./Flag";

export const FlagGroup: React.FC = () => {
  const context = useContext(FlagContext);

  const location = useLocation();

  const clearFlags = context?.clearFlags;

  // Dismiss non-persistent flags on navigation
  useEffect(() => {
    if (clearFlags) {
      clearFlags();
    }
  }, [location.pathname, clearFlags]);

  if (!context) {
    return null;
  }

  const { flags, dismissFlag } = context;

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed inset-0 z-50 flex items-end px-4 py-6 sm:items-end sm:p-6"
    >
      <div className="flex w-full flex-col items-center space-y-4 sm:items-start">
        {flags.map((flag) => (
          <Flag key={flag.id} flag={flag} onDismiss={dismissFlag} />
        ))}
      </div>
    </div>
  );
};

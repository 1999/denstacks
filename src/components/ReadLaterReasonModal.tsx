import React, { useState, useEffect, useCallback } from "react";

interface ReadLaterReasonModalProps {
  isOpen: boolean;
  onSave: (reason: string) => void;
  onCancel: () => void;
}

const MAX_REASON_LENGTH = 1000;

export const ReadLaterReasonModal: React.FC<ReadLaterReasonModalProps> = ({
  isOpen,
  onSave,
  onCancel,
}) => {
  const [reason, setReason] = useState("");

  // Handle Escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setReason("");
        onCancel();
      }
    },
    [onCancel]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, handleKeyDown]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setReason("");
      onCancel();
    }
  };

  const handleCancel = () => {
    setReason("");
    onCancel();
  };

  const handleSave = () => {
    const trimmedReason = reason.trim();
    setReason("");
    onSave(trimmedReason);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2 id="modal-title" className="text-library-brown-900 mb-4 font-serif text-xl font-bold">
          Add to Read Later
        </h2>

        <div className="mb-4">
          <label
            htmlFor="read-later-reason"
            className="text-library-brown-700 mb-2 block text-sm font-medium"
          >
            Why do you want to read this book? (optional)
          </label>
          <input
            id="read-later-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value.slice(0, MAX_REASON_LENGTH))}
            className="focus:ring-library-burgundy-500 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-transparent focus:ring-2 focus:outline-none"
            placeholder="e.g., Recommended by a friend, Saw on BookTok..."
            maxLength={MAX_REASON_LENGTH}
            autoFocus
          />
          <p className="mt-1 text-right text-sm text-gray-500">
            {reason.length} / {MAX_REASON_LENGTH}
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={handleCancel}
            className="text-library-brown-700 border-library-brown-300 hover:bg-library-brown-50 focus:ring-library-brown-500 rounded-md border bg-white px-4 py-2 text-sm font-medium transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="bg-library-brown-600 hover:bg-library-brown-700 focus:ring-library-brown-500 rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

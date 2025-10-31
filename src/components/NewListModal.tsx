import React, { useState, useEffect, useCallback } from "react";

interface NewListModalProps {
  isOpen: boolean;
  existingNames: string[];
  onSave: (name: string) => void;
  onCancel: () => void;
}

export const NewListModal: React.FC<NewListModalProps> = ({
  isOpen,
  existingNames,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setName("");
        setError(null);
        onCancel();
      }
    },
    [onCancel]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setName("");
      setError(null);
      onCancel();
    }
  };

  const handleCancel = () => {
    setName("");
    setError(null);
    onCancel();
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      setError("A list with this name already exists.");
      return;
    }
    setName("");
    setError(null);
    onSave(trimmed);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-list-modal-title"
    >
      <div className="mx-4 w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <h2
          id="new-list-modal-title"
          className="text-library-brown-900 mb-4 font-serif text-xl font-bold"
        >
          New list
        </h2>

        <div className="mb-4">
          <label
            htmlFor="new-list-name"
            className="text-library-brown-700 mb-2 block text-sm font-medium"
          >
            List name
          </label>
          <input
            id="new-list-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
            }}
            className={`focus:ring-library-burgundy-500 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-transparent focus:ring-2 focus:outline-none ${error ? "border-red-500" : "border-gray-300"}`}
            placeholder="e.g., Favourites, 2024 reads..."
            autoFocus
          />
          {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex justify-end gap-3">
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
            disabled={!name.trim()}
            className="bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

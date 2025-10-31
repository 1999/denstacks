import React, { useState, useEffect, useCallback } from "react";
import { type BookRecord, type ListRecord } from "../../services/database";

interface ListPickerModalProps {
  isOpen: boolean;
  book: BookRecord;
  lists: ListRecord[];
  onUpdateLists: (listIds: string[]) => Promise<void>;
  onClose: () => void;
}

export const ListPickerModal: React.FC<ListPickerModalProps> = ({
  isOpen,
  book,
  lists,
  onUpdateLists,
  onClose,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(book.lists ?? []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedIds(book.lists ?? []);
  }, [book.lists]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const toggle = (listId: string) =>
    setSelectedIds((prev) =>
      prev.includes(listId) ? prev.filter((id) => id !== listId) : [...prev, listId]
    );

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateLists(selectedIds);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-picker-title"
    >
      <div className="mx-4 w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <h2
          id="list-picker-title"
          className="text-library-brown-900 mb-4 font-serif text-xl font-bold"
        >
          Add to lists
        </h2>

        <ul className="mb-4 space-y-2">
          {lists.map((list) => (
            <li key={list.id}>
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(list.id)}
                  onChange={() => toggle(list.id)}
                  className="text-library-burgundy-600 focus:ring-library-burgundy-500 h-4 w-4 rounded border-gray-300"
                />
                <span className="text-library-brown-900 text-sm font-medium">{list.name}</span>
              </label>
            </li>
          ))}
        </ul>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-library-brown-700 border-library-brown-300 hover:bg-library-brown-50 focus:ring-library-brown-500 rounded-md border bg-white px-4 py-2 text-sm font-medium transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

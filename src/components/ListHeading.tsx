import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDownIcon, PlusIcon } from "@heroicons/react/20/solid";
import { type ListRecord } from "../services/database";
import { NewListModal } from "./NewListModal";

interface ListHeadingProps {
  lists: ListRecord[];
  currentListId: string | undefined;
  totalBooks: number | null;
  onCreateList: (name: string) => void;
}

export const ListHeading: React.FC<ListHeadingProps> = ({
  lists,
  currentListId,
  totalBooks,
  onCreateList,
}) => {
  const currentList = lists.find((l) => l.id === currentListId);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showDropdown]);

  const handleSelectList = (id: string) => {
    setShowDropdown(false);
    navigate(`/mybooks/${id}`);
  };

  const handleNewList = () => {
    setShowModal(true);
  };

  return (
    <>
      <NewListModal
        isOpen={showModal}
        existingNames={lists.map((l) => l.name)}
        onSave={(name) => {
          setShowModal(false);
          onCreateList(name);
        }}
        onCancel={() => setShowModal(false)}
      />
      <div ref={containerRef} className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={() => lists.length > 1 && setShowDropdown((v) => !v)}
          className="text-library-brown-900 group inline-flex items-center gap-1 font-serif text-xl font-bold"
          aria-haspopup="listbox"
          aria-expanded={showDropdown}
        >
          {currentList?.name ?? "My Books"}
          {totalBooks !== null && <span className="text-library-brown-500">({totalBooks})</span>}
          {lists.length > 1 && (
            <ChevronDownIcon
              className={`text-library-brown-400 mt-0.5 h-5 w-5 transition-transform ${showDropdown ? "rotate-180" : ""}`}
            />
          )}
        </button>

        <button
          type="button"
          onClick={handleNewList}
          aria-label="New list"
          className="text-library-brown-400 hover:text-library-brown-600 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
        </button>

        {showDropdown && (
          <div
            role="listbox"
            className="border-library-brown-200 absolute top-full left-0 z-20 mt-1.5 min-w-48 rounded-lg border bg-white py-1 shadow-lg"
          >
            {lists.map((list) => (
              <button
                key={list.id}
                role="option"
                aria-selected={list.id === currentListId}
                type="button"
                onClick={() => handleSelectList(list.id)}
                className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                  list.id === currentListId
                    ? "text-library-burgundy-700 bg-library-burgundy-50 font-medium"
                    : "text-library-brown-700 hover:bg-library-brown-50"
                }`}
              >
                {list.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

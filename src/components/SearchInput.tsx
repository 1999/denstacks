import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { searchByQuery } from "../services/api/search-query";
import { formatAuthors } from "../utils/format";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { track as mixpanelTrack } from "../utils/mixpanel";
import { captureException } from "../utils/sentry";
import {
  isBookDetailsWithIsbn,
  isBookDetailsWithCustomSource,
  type BookDetails,
} from "../types/book";
import { conversionSearch, trackGoogle } from "../utils/gtag";

interface SearchInputProps {
  placeholder?: string;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const DEBOUNCE_TIMEOUT = 300;

const getBookUrl = (result: BookDetails): string => {
  if (isBookDetailsWithIsbn(result)) {
    return `/isbn13/${result.isbn13}`;
  }
  if (isBookDetailsWithCustomSource(result)) {
    return `/alt/${result.customSource}`;
  }
  throw new Error("Invalid book details in search input");
};

export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder = "Search for books...",
  className = "",
  inputRef: externalInputRef,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const internalInputRef = useRef<HTMLInputElement>(null);
  const inputRef = externalInputRef || internalInputRef;
  const resultsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | undefined>(undefined);
  const queryRef = useRef(query);

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  const search = useCallback(
    async (searchQuery: string) => {
      if (searchQuery.length < 3) {
        setResults([]);
        setIsOpen(false);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        mixpanelTrack("SearchingForBook");
        const searchResults = await searchByQuery(searchQuery);

        // Only update if search query still matches current input
        if (searchQuery !== queryRef.current.trim()) {
          return;
        }

        setResults(searchResults);
        setIsOpen(true);
        setSelectedIndex(-1);
      } catch (err) {
        // Only show error if query still matches
        if (searchQuery !== queryRef.current.trim()) {
          return;
        }
        captureException(err);
        setError("Search failed. Please try again.");
        setResults([]);
        setIsOpen(false);
      } finally {
        // Only reset loading if this was the latest query
        if (searchQuery === queryRef.current.trim()) {
          setIsLoading(false);
        }

        trackGoogle(conversionSearch);
      }
    },
    [] // No dependencies needed as we use refs for latest values
  );

  const debouncedSearch = useCallback(
    (searchQuery: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = window.setTimeout(() => {
        search(searchQuery);
      }, DEBOUNCE_TIMEOUT);
    },
    [search]
  );

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length >= 3) {
      debouncedSearch(trimmedQuery);
    } else {
      // Clear results immediately if query is too short
      setResults([]);
      setIsOpen(false);
      setSelectedIndex(-1);
      setIsLoading(false);
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    }

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [query, debouncedSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          const result = results[selectedIndex];
          const path = getBookUrl(result);
          navigate(path);
          handleLinkClick();
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleLinkClick = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (
        inputRef.current &&
        resultsRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        !resultsRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    },
    [inputRef]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          {isLoading ? (
            <svg
              className="h-5 w-5 animate-spin text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ) : (
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          className="block w-full rounded-lg border border-gray-300 bg-white py-3 pr-10 pl-10 text-lg leading-5 placeholder-gray-500 focus:border-transparent focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          aria-label="Search for books"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          role="combobox"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1 rounded-lg border border-red-200 bg-red-50 p-3 shadow-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {isOpen && (
        <div
          ref={resultsRef}
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-80 overflow-y-auto rounded-lg border border-gray-300 bg-white shadow-lg"
          role="listbox"
        >
          {results.length === 0 && !isLoading ? (
            <div className="p-3 text-center text-sm text-gray-500">No results found</div>
          ) : (
            results.map((result, index) => (
              <Link
                key={`linkitem-${index}`}
                to={getBookUrl(result)}
                onClick={handleLinkClick}
                className={`block w-full p-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none ${
                  index === selectedIndex ? "bg-blue-50" : ""
                } ${index !== results.length - 1 ? "border-b border-gray-100" : ""}`}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <div className="flex items-start space-x-3">
                  {result.cover && (
                    <img
                      src={result.cover}
                      alt={`Cover of ${result.title}`}
                      className="h-12 w-10 flex-shrink-0 rounded object-cover"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = "none";
                      }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{result.title}</p>
                    <p className="truncate text-sm text-gray-500">
                      {formatAuthors(result.authors)}
                    </p>
                    {result.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                        {result.description.length > 100
                          ? `${result.description.slice(0, 100)}...`
                          : result.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
};

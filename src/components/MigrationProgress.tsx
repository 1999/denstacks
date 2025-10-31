import React from "react";
import type { DataRowIdentifier } from "../utils/import";
import {
  getGoogleBooksVolumeId,
  getOpenLibraryEditionId,
  getOpenLibraryWorkId,
  isBookSourceGoogleBooks,
  isBookSourceOpenLibraryEdition,
  isBookSourceOpenLibraryWork,
} from "../source";

type ImportError = {
  row: {
    identifier: DataRowIdentifier;
  };
};

type MigrationProgressProps = {
  totalRows: number;
  processedRows: number;
  isComplete: boolean;
  booksChanged: number;
  reviewsChanged: number;
  importErrors: ImportError[];
  onContinue: () => void;
};

const getRowTitle = (identifier: DataRowIdentifier): React.ReactNode => {
  if (typeof identifier === "object") {
    return `${identifier.author} - ${identifier.title}`;
  }

  if (isBookSourceOpenLibraryEdition(identifier)) {
    return (
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={`https://openlibrary.org/books/${getOpenLibraryEditionId(identifier)}`}
      >
        Book from OpenLibrary database with invalid edition
      </a>
    );
  }

  if (isBookSourceOpenLibraryWork(identifier)) {
    return (
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={`https://openlibrary.org/works/${getOpenLibraryWorkId(identifier)}`}
      >
        Book from OpenLibrary database with no valid editions
      </a>
    );
  }

  if (isBookSourceGoogleBooks(identifier)) {
    return (
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={`https://books.google.com/books?id=${getGoogleBooksVolumeId(identifier)}`}
      >
        Book from Google Books with no valid editions
      </a>
    );
  }

  return `Book with invalid ISBN: ${identifier}`;
};

export const MigrationProgress: React.FC<MigrationProgressProps> = ({
  totalRows,
  processedRows,
  isComplete,
  booksChanged,
  reviewsChanged,
  importErrors,
  onContinue,
}) => {
  return (
    <div className="mt-8 border-t border-gray-200 pt-8">
      <h2 className="mb-4 text-xl font-semibold text-gray-900">
        Import Progress
        {isComplete && ": completed"}
      </h2>
      <div className="mb-4 h-4 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="bg-library-sage-600 h-4 rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${Math.min(100, (processedRows / totalRows) * 100)}%`,
          }}
        ></div>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">
          Processed {processedRows} of {totalRows}
        </span>
        {importErrors.length > 0 && (
          <span className="font-medium text-red-600">{importErrors.length} error(s)</span>
        )}
      </div>
      {isComplete && (
        <div className="bg-library-sage-50 border-library-sage-100 animate-fade-in mt-8 rounded-lg border p-6">
          {totalRows === 0 ? (
            <p className="text-library-sage-800 mb-4">The Goodreads CSV file is empty.</p>
          ) : booksChanged > 0 || reviewsChanged > 0 ? (
            <>
              <p className="text-library-sage-800 mb-4">
                We have finished importing your data. As part of the import, we:
              </p>
              <ul className="text-library-sage-700 mb-6 ml-2 list-inside list-disc space-y-1">
                {booksChanged > 0 && (
                  <li>
                    Added <span className="text-library-sage-900 font-medium">{booksChanged}</span>{" "}
                    books to your library
                  </li>
                )}
                {reviewsChanged > 0 && (
                  <li>
                    Imported{" "}
                    <span className="text-library-sage-900 font-medium">{reviewsChanged}</span>{" "}
                    reviews
                  </li>
                )}
              </ul>
            </>
          ) : (
            <p className="text-library-sage-800 mb-4">
              No new books or reviews were imported as they are already in your local database.
            </p>
          )}

          {importErrors.length > 0 && (
            <div className="border-library-sage-200 mt-6 border-t pt-6">
              <p className="text-library-sage-800 mb-4 font-medium">
                We failed to match these books and you will need to add them manually:
              </p>
              <ul className="text-library-sage-700 prose mb-6 ml-2 list-inside list-disc space-y-1">
                {importErrors.map((error, index) => (
                  <li key={index}>{getRowTitle(error.row.identifier)}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-center">
            <button
              onClick={onContinue}
              className="bg-library-sage-600 hover:bg-library-sage-700 focus:ring-library-sage-500 inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              Continue to My Library
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

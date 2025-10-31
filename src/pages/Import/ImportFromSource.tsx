import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFlag } from "../../hooks/useFlag";
import { BackToPage } from "../../components/BackToPage";
import { ProcessImportRowError } from "./errors";
import { SEO } from "../../components/SEO";
import { useStorage } from "../../contexts/StorageContext";
import { MigrationProgress } from "../../components/MigrationProgress";
import { handleImport, type ImportEvents } from "./handler-import";
import type { ExternalBooksService, ImportingStatus } from "./types";
import { usePreventUnload } from "../../hooks/usePreventUnload";
import { H1 } from "../../components/Typography";
import { PageLayout } from "../../components/PageLayout";

export type ImportFromSourceProps<TRow> = {
  heading: string;
  uploadButtonText: string;
  seoTitle: string;
  seoDescription: string;
  externalService: ExternalBooksService<TRow>;
  instructions: React.ReactNode;
  events: ImportEvents;
};

export const ImportFromSource = <TRow,>({
  heading,
  uploadButtonText,
  instructions,
  seoTitle,
  seoDescription,
  externalService,
  events,
}: ImportFromSourceProps<TRow>): React.ReactElement => {
  const navigate = useNavigate();
  const { addFlag } = useFlag();
  const [isImporting, setIsImporting] = useState(false);
  const [importingStatus, setImportingStatus] = useState<ImportingStatus | null>(null);
  const { storage, deviceId } = useStorage();
  usePreventUnload(importingStatus?.processedRows.length !== importingStatus?.totalRows);

  const onImport = () => {
    handleImport({
      storage,
      deviceId,
      setIsImporting,
      setImportingStatus,
      addFlag,
      events,
      externalService,
    });
  };

  // bake the row into the errors objects
  const importErrors =
    importingStatus?.processedRows
      .map(({ result, row }) =>
        result instanceof Error
          ? new ProcessImportRowError(row, result)
          : result.error
            ? new ProcessImportRowError(row, result.error)
            : null
      )
      .filter((row) => row instanceof ProcessImportRowError) ?? [];

  // prepare the final stats
  const booksChanged =
    importingStatus?.processedRows.filter(
      ({ result }) => !(result instanceof Error) && (result.addBook || result.updateBook)
    ).length ?? 0;

  const reviewsChanged =
    importingStatus?.processedRows.filter(
      ({ result }) => !(result instanceof Error) && result.addReviews
    ).length ?? 0;

  return (
    <PageLayout>
      <SEO title={seoTitle} description={seoDescription} />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-8">{heading}</H1>

        <div className="mb-4 border-t border-gray-200 pt-8">
          {/* Instructions */}
          <div className="bg-library-sage-50 mt-4 mb-6 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="text-library-sage-400 h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <div className="ml-3">
                <h3 className="text-library-sage-800 text-sm font-medium">Instructions</h3>
                <div className="text-library-sage-700 mt-2 text-sm">
                  <ol className="text-library-sage-700 list-inside list-decimal space-y-1 text-sm">
                    {instructions}
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Upload button */}
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
            <div>
              <button
                onClick={onImport}
                disabled={isImporting}
                className={`focus:ring-library-brown-500 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                  isImporting ? "cursor-not-allowed opacity-50" : ""
                }`}
              >
                {isImporting ? (
                  "Importing..."
                ) : (
                  <>
                    <svg
                      className="mr-2 -ml-1 h-5 w-5 text-gray-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m-4 4v12"
                      />
                    </svg>
                    {uploadButtonText}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Progress */}
        {importingStatus && (
          <MigrationProgress
            totalRows={importingStatus.totalRows}
            processedRows={importingStatus.processedRows.length}
            isComplete={importingStatus.processedRows.length === importingStatus.totalRows}
            booksChanged={booksChanged}
            reviewsChanged={reviewsChanged}
            importErrors={importErrors}
            onContinue={() => navigate("/")}
          />
        )}
      </div>
    </PageLayout>
  );
};

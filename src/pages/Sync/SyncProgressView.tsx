import React from "react";
import { MigrationProgress } from "../../components/MigrationProgress";
import type { ImportingStatus, DataRow } from "../Import/types";
import { H1 } from "../../components/Typography";

interface SyncProgressViewProps {
  importingStatus: ImportingStatus | null;
  isComplete: boolean;
  booksChanged: number;
  reviewsChanged: number;
  importErrors: { row: DataRow }[];
  onContinue: () => void;
}

export const SyncProgressView: React.FC<SyncProgressViewProps> = ({
  importingStatus,
  isComplete,
  booksChanged,
  reviewsChanged,
  importErrors,
  onContinue,
}) => {
  return (
    <>
      <H1 className="mb-6">Syncing Your Library</H1>
      <MigrationProgress
        totalRows={importingStatus?.totalRows || 0}
        processedRows={importingStatus?.processedRows.length || 0}
        isComplete={isComplete}
        booksChanged={booksChanged}
        reviewsChanged={reviewsChanged}
        importErrors={importErrors}
        onContinue={onContinue}
      />
    </>
  );
};

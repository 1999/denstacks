import React from "react";
import { ImportFromSource, type ImportFromSourceProps } from "./ImportFromSource";
import { type GoodReadsDataRow, GoodReadsService } from "./goodreads";
import { type StorygraphDataRow, StorygraphService } from "./storygraph";
import { BackupService } from "./backup";
import type { BackupRow } from "./same-format-service";
import { useStorage } from "../../contexts/StorageContext";

type ImportPageProps = {
  source: "goodreads" | "storygraph" | "backup";
};

const goodReadsProps: ImportFromSourceProps<GoodReadsDataRow> = {
  heading: "Import from Goodreads",
  uploadButtonText: "Upload Goodreads CSV file",
  seoTitle: "Migrate Your Goodreads Library to Den Stacks",
  seoDescription:
    "Seamlessly import your Goodreads library into Den Stacks. Move your reading history, shelves, and reviews to a privacy-focused home.",
  instructions: (
    <>
      <li>
        Go to{" "}
        <a
          href="https://www.goodreads.com/review/import"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          Goodreads Export
        </a>{" "}
        page.
      </li>
      <li>Click "Export Library" and download the CSV file.</li>
      <li>Upload the file here.</li>
    </>
  ),
  externalService: new GoodReadsService(),
  events: {
    start: "GoodreadsImportStarted",
    success: "GoodreadsImportSuccess",
    fail: "GoodreadsImportFailed",
  },
};

const storygraphProps: ImportFromSourceProps<StorygraphDataRow> = {
  heading: "Import from Storygraph",
  uploadButtonText: "Upload Storygraph CSV file",
  seoTitle: "Migrate Your Storygraph Library to Den Stacks",
  seoDescription:
    "Seamlessly import your Storygraph library into Den Stacks. Move your reading history, to-read pile, and reviews to a privacy-focused home.",
  instructions: (
    <>
      <li>
        Go to{" "}
        <a
          href="https://app.thestorygraph.com/user-export"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          Storygraph Export
        </a>{" "}
        page.
      </li>
      <li>Click "Generate export", and wait for the email with your download link.</li>
      <li>Download the CSV file and upload it here.</li>
    </>
  ),
  externalService: new StorygraphService(),
  events: {
    start: "StorygraphImportStarted",
    success: "StorygraphImportSuccess",
    fail: "StorygraphImportFailed",
  },
};

const localBackupStaticProps = {
  heading: "Import from backup file",
  uploadButtonText: "Upload backup JSON file",
  seoTitle: "Import From Local Backup",
  seoDescription: "Restore your previously made backup of Den Stacks.",
  instructions: (
    <>
      <li>Locate the exported JSON backup file.</li>
      <li>Upload it here.</li>
    </>
  ),
  events: {
    start: "LocalBackupImportStarted",
    success: "LocalBackupImportSuccess",
    fail: "LocalBackupImportFailed",
  },
};

export const ImportPage: React.FC<ImportPageProps> = ({ source }) => {
  const { storage } = useStorage();

  switch (source) {
    case "goodreads":
      return <ImportFromSource<GoodReadsDataRow> {...goodReadsProps} />;
    case "storygraph":
      return <ImportFromSource<StorygraphDataRow> {...storygraphProps} />;
    case "backup": {
      const backupProps: ImportFromSourceProps<BackupRow> = {
        ...localBackupStaticProps,
        externalService: new BackupService(storage.getDbVersion()),
      };
      return <ImportFromSource {...backupProps} />;
    }
    default:
      throw new Error("Unknown import page source");
  }
};

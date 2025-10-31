import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useFlag } from "../../hooks/useFlag";
import { BackToPage } from "../../components/BackToPage";
import { handleExport } from "./handler-export";
import { handleCleanup } from "./handler-cleanup";
import { SEO } from "../../components/SEO";
import { useStorage } from "../../contexts/StorageContext";
import { H1 } from "../../components/Typography";
import { PageLayout } from "../../components/PageLayout";

export const SettingsPage: React.FC = () => {
  const { addFlag } = useFlag();
  const [isExporting, setIsExporting] = useState(false);
  const [isCleanedUp, setIsCleanedUp] = useState(false);
  const { storage, deviceId } = useStorage();

  return (
    <PageLayout>
      <SEO
        title="Den Stacks Settings - Configure Your Preferences"
        description="Manage your Den Stacks application settings and data preferences."
      />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-8">Settings</H1>

        {/* SECTION 1: SYNC & BACKUP */}
        <div className="border-t border-gray-200 pt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Sync & Backup</h2>
          <p className="mb-6 text-gray-600">Keep your library safe or move it to another device.</p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleExport(storage, setIsExporting, addFlag)}
              disabled={isExporting}
              className={`bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                isExporting ? "cursor-not-allowed opacity-75" : ""
              }`}
            >
              {isExporting ? (
                <>
                  <svg
                    className="mr-2 -ml-1 h-5 w-5 animate-spin"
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
                  Exporting...
                </>
              ) : (
                <>
                  <svg
                    className="mr-2 -ml-1 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  Export data
                </>
              )}
            </button>

            <Link
              to="/import/device"
              className="focus:ring-library-brown-500 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:outline-none"
              rel="nofollow"
            >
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
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
              Sync with another device
            </Link>
          </div>
        </div>

        {/* SECTION 2: IMPORT */}
        <div className="mt-8 border-t border-gray-200 pt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Import Library</h2>
          <p className="mb-6 text-gray-600">
            Import your library from other services or a local backup file.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/import/goodreads"
              className="focus:ring-library-brown-500 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              Import Goodreads CSV
            </Link>
            <Link
              to="/import/storygraph"
              className="focus:ring-library-brown-500 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              Import Storygraph CSV
            </Link>
            <Link
              to="/import/backup"
              className="focus:ring-library-brown-500 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              Import from backup file
            </Link>
          </div>
        </div>

        {/* SECTION 3: SYSTEM & DANGER ZONE */}
        <div className="mt-8 border-t border-gray-200 pt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">System & Maintenance</h2>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium tracking-wider text-gray-500 uppercase">
                    Device ID
                  </dt>
                  <dd className="mt-1 font-mono text-sm break-all text-gray-900">{deviceId}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium tracking-wider text-gray-500 uppercase">
                    Revision
                  </dt>
                  <dd className="mt-1 font-mono text-sm text-gray-900">
                    {import.meta.env.VITE_RELEASE_VERSION.substring(0, 7)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg bg-red-50 p-6 ring-1 ring-red-200">
              <h3 className="mb-2 text-sm font-bold tracking-tight text-red-800 uppercase">
                Danger Zone
              </h3>
              <p className="mb-4 text-sm text-red-700">
                Permanently delete all library data, reviews, and settings from this device.
                <b> This cannot be undone.</b>
              </p>
              <button
                onClick={handleCleanup(storage, addFlag, setIsCleanedUp)}
                disabled={isCleanedUp}
                className={`inline-flex items-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none ${
                  isCleanedUp ? "cursor-not-allowed opacity-50" : ""
                }`}
              >
                <svg
                  className="mr-2 -ml-1 h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Clean up everything
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

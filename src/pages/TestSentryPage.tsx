import React from "react";
import { captureException } from "../utils/sentry";
import { PageLayout } from "../components/PageLayout";

export const TestSentryPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
        <button
          onClick={() => {
            captureException(new Error("Sentry Test Error"));
          }}
          className={`bg-library-brown-600 hover:bg-library-brown-700 focus:ring-library-brown-500 inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none`}
        >
          Call captureException() explicitly
        </button>

        <button
          onClick={() => {
            throw new Error("Sentry Test Error");
          }}
          className={`bg-library-brown-600 hover:bg-library-brown-700 focus:ring-library-brown-500 inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none`}
        >
          Break the world by throwing an error
        </button>
      </div>
    </PageLayout>
  );
};

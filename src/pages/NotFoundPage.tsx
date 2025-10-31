import React from "react";
import { NotFound } from "../components/NotFound";
import { BackToPage } from "../components/BackToPage";
import { PageLayout } from "../components/PageLayout";

export const NotFoundPage: React.FC = () => {
  return (
    <PageLayout>
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <NotFound
          title="Page Not Found - Return to Library"
          message="The page you are looking for does not exist. Return to your personal library and continue tracking your reading."
        />
      </div>
    </PageLayout>
  );
};

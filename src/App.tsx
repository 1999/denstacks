import React, { lazy, Suspense, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { MyBooksPage } from "./pages/MyBooksPage";
import { ReadLaterPage } from "./pages/ReadLaterPage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { BookDetailsPage } from "./pages/BookDetailsPage/BookDetailsPage";
import { SettingsPage } from "./pages/Settings/SettingsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { AboutPage } from "./pages/AboutPage";
import { LandingPage } from "./pages/LandingPage";
import { ContactPage } from "./pages/ContactPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { TermsOfServicePage } from "./pages/TermsOfServicePage";
import { AnnouncementBanner } from "./components/AnnouncementBanner";
import { StorageService } from "./services/storage";
import { TestSentryPage } from "./pages/TestSentryPage";
import { captureException } from "./utils/sentry";
import { FlagGroup } from "./components/Flag/FlagGroup";
import { useStorage } from "./contexts/StorageContext";
import { RememberMePage } from "./pages/RememberMePage";

type BackupBannerStatus = "hidden" | "never-done-before" | "too-long-since-last-backup";

const MIN_TIME_SINCE_LAST_BACKUP = 7 * 24 * 60 * 60 * 1000;

// Lazy load ImportPage
const ImportPage = lazy(() =>
  import("./pages/Import/ImportPage").then(({ ImportPage }) => ({
    default: ImportPage,
  }))
);

// Lazy load SyncPage
const SyncPage = lazy(() =>
  import("./pages/Sync/SyncPage").then(({ SyncPage }) => ({
    default: SyncPage,
  }))
);

const checkBackupStatus = async (storage: StorageService): Promise<BackupBannerStatus> => {
  const [lastExported, totalReviews] = await Promise.all([
    storage.getLastExportedDate(),
    storage.getTotalReviewsCount(),
  ]);

  // no need to annoy people if they haven't left any reviews yet
  if (!totalReviews) {
    return "hidden";
  }

  if (!lastExported) {
    return "never-done-before";
  }

  const now = new Date();
  if (now.getTime() - lastExported.getTime() > MIN_TIME_SINCE_LAST_BACKUP) {
    return "too-long-since-last-backup";
  }

  return "hidden";
};

const AppContent: React.FC = () => {
  const [backupBanner, setBackupBanner] = useState<BackupBannerStatus>("hidden");
  const { storage } = useStorage();

  useEffect(() => {
    checkBackupStatus(storage)
      .then((status) => {
        setBackupBanner(status);
      })
      .catch(captureException);
  }, [storage]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {backupBanner === "never-done-before" && (
        <AnnouncementBanner onClose={() => setBackupBanner("hidden")}>
          Don't forget to regularly backup your reviews. Go to{" "}
          <Link to="/settings" className="hover:text-library-cream-200 font-medium underline">
            Settings
          </Link>{" "}
          to do that.
        </AnnouncementBanner>
      )}
      {backupBanner === "too-long-since-last-backup" && (
        <AnnouncementBanner onClose={() => setBackupBanner("hidden")}>
          You haven't backed up your reviews in a while. Go to{" "}
          <Link to="/settings" className="hover:text-library-cream-200 font-medium underline">
            Settings
          </Link>{" "}
          to do that.
        </AnnouncementBanner>
      )}
      <Navbar />
      <div className="flex-1">
        <Routes>
          {/* My Books - list of read books */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/mybooks/:listId" element={<MyBooksPage />} />

          <Route path="/later" element={<ReadLaterPage />} />

          {/* Reviews list */}
          <Route path="/reviews" element={<ReviewsPage />} />

          {/* Book details page */}
          <Route path="/isbn13/:isbn" element={<BookDetailsPage />} />
          <Route path="/alt/:customSource" element={<BookDetailsPage />} />

          {/* User pages */}
          <Route path="/settings" element={<SettingsPage />} />

          {/* Static pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />

          {/* Import */}
          <Route
            path="/import/goodreads"
            element={
              <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
                <ImportPage source="goodreads" />
              </Suspense>
            }
          />
          <Route
            path="/import/storygraph"
            element={
              <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
                <ImportPage source="storygraph" />
              </Suspense>
            }
          />
          <Route
            path="/import/backup"
            element={
              <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
                <ImportPage source="backup" />
              </Suspense>
            }
          />
          <Route
            path="/import/device"
            element={
              <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
                <SyncPage />
              </Suspense>
            }
          />

          {/* Utils */}
          <Route path="/test-sentry" element={<TestSentryPage />} />
          <Route path="/1999" element={<RememberMePage />} />

          {/* Error pages */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <AppContent />
        <FlagGroup />
      </Router>
    </ErrorBoundary>
  );
};

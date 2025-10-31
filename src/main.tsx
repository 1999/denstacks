import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { ensurePersistenceStorage, getStorageUsage } from "./utils/storage";
import { init as mixpanelInit } from "./utils/mixpanel";
import { init as sentryInit, setUser as setSentryUser, captureException } from "./utils/sentry";
import { FlagProvider } from "./contexts/FlagContext";
import { StorageProvider } from "./contexts/StorageContext";
import { initializeDatabase } from "./services/database";
import type { Connection } from "./utils/sklad/connection";
import { StorageService } from "./services/storage";
import "./pwa";

const renderApp = (connection: Connection, deviceId: string) => {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element not found");
  }

  createRoot(rootElement).render(
    <React.StrictMode>
      <StorageProvider connection={connection} deviceId={deviceId}>
        <FlagProvider>
          <App />
        </FlagProvider>
      </StorageProvider>
    </React.StrictMode>
  );
};

const initialiseApp = async () => {
  // first, render app
  const { connection, deviceId } = await initializeDatabase();
  renderApp(connection, deviceId);

  // load and initialise Mixpanel asynchronously
  mixpanelInit(deviceId).catch(captureException);

  // request browser to store data persistently
  ensurePersistenceStorage().catch(captureException);

  // load and initialise Sentry asynchronously
  const storage = new StorageService(connection, deviceId);
  Promise.all([
    sentryInit(),
    getStorageUsage(),
    storage.getTotalReviewsCount(),
    storage.getTotalRecordsCount(),
  ])
    .then(([storageUsedPercentage, totalReviewsCount, totalRecordsCount]) => {
      setSentryUser(deviceId, {
        storageUsedPercentage,
        totalReviewsCount,
        totalRecordsCount,
      });
    })
    .catch(captureException);
};

initialiseApp().catch(captureException);

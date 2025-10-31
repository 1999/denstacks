import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Connection } from "../utils/sklad/connection";
import { StorageService } from "../services/storage";

type StorageContextType = {
  storage: StorageService;
  deviceId: string;
};

// eslint-disable-next-line react-refresh/only-export-components -- splitting is often considered overkill for simple context files
export const StorageContext = createContext<StorageContextType | undefined>(undefined);

interface StorageProviderProps {
  connection: Connection;
  deviceId: string;
  children: ReactNode;
}

export const StorageProvider: React.FC<StorageProviderProps> = ({
  connection,
  deviceId,
  children,
}) => {
  const storage = useMemo(() => new StorageService(connection, deviceId), [connection, deviceId]);

  return (
    <StorageContext.Provider value={{ storage, deviceId }}>{children}</StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- splitting is often considered overkill for simple context files
export const useStorage = (): StorageContextType => {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error("useStorage must be used within a StorageProvider");
  }
  return context;
};

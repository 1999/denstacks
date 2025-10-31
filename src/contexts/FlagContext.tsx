import React, { createContext, useCallback, useState, type ReactNode } from "react";

export type FlagType = "success" | "warning" | "error";

export interface FlagAction {
  content: string;
  onClick: (id: string) => void;
}

export interface Flag {
  id: string;
  title: string;
  description?: string;
  type: FlagType;
  actions?: FlagAction[];
  persistent?: boolean;
}

interface FlagContextType {
  flags: Flag[];
  addFlag: (flag: Omit<Flag, "id">) => string;
  dismissFlag: (id: string) => void;
  clearFlags: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components -- splitting is often considered overkill for simple context files
export const FlagContext = createContext<FlagContextType | undefined>(undefined);

export const FlagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [flags, setFlags] = useState<Flag[]>([]);

  const dismissFlag = useCallback((id: string) => {
    setFlags((prev) => prev.filter((flag) => flag.id !== id));
  }, []);

  const clearFlags = useCallback(() => {
    setFlags((prev) => prev.filter((flag) => flag.persistent));
  }, []);

  const addFlag = useCallback(
    (flag: Omit<Flag, "id">) => {
      const id = crypto.randomUUID();
      const newFlag = { ...flag, id };

      setFlags((prev) => [...prev, newFlag]);

      // Only auto-dismiss non-persistent flags
      if (!flag.persistent) {
        setTimeout(() => {
          dismissFlag(id);
        }, 5000);
      }

      return id;
    },
    [dismissFlag]
  );

  return (
    <FlagContext.Provider value={{ flags, addFlag, dismissFlag, clearFlags }}>
      {children}
    </FlagContext.Provider>
  );
};

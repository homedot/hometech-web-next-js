"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { GENERAL_APPLICATION } from "@/lib/careers";
import { ApplicationDialog } from "./ApplicationDialog";

type ApplicationContextValue = {
  openApplication: (role?: string) => void;
};

const ApplicationContext = createContext<ApplicationContextValue | null>(null);

/** Wraps the careers page so any Apply button can open the one application form. */
export function ApplicationProvider({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactNode;
}) {
  const [role, setRole] = useState<string | null>(null);

  const openApplication = useCallback((next?: string) => {
    setRole(next ?? GENERAL_APPLICATION);
  }, []);

  const value = useMemo(() => ({ openApplication }), [openApplication]);

  return (
    <ApplicationContext value={value}>
      {children}
      {role !== null && (
        <ApplicationDialog
          key={role}
          role={role}
          roles={roles}
          onClose={() => setRole(null)}
        />
      )}
    </ApplicationContext>
  );
}

export function useApplication() {
  const ctx = useContext(ApplicationContext);
  if (!ctx) throw new Error("useApplication must be used inside <ApplicationProvider>");
  return ctx;
}

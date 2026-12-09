"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { AcademicPublication, AuthCapabilities } from "@/types/research";

interface GuestStorageSnapshot {
  savedPaperIds: string[];
  savedPublications: AcademicPublication[];
  recentQueries: string[];
}

interface GuestSessionContextValue {
  auth: AuthCapabilities;
  savedPaperIds: string[];
  savedPublications: AcademicPublication[];
  recentQueries: string[];
  toggleSavedPaper: (paperId: string) => void;
  isPaperSaved: (paperId: string) => boolean;
  toggleSavedPublication: (publication: AcademicPublication) => void;
  isPublicationSaved: (publicationId: string) => boolean;
  recordSearchQuery: (query: string) => void;
  clearGuestHistory: () => void;
}

const STORAGE_KEY = "anvesa_guest_session_v1";
const CHANGE_EVENT = "anvesa-guest-session-change";

const EMPTY_SNAPSHOT: GuestStorageSnapshot = {
  savedPaperIds: [],
  savedPublications: [],
  recentQueries: [],
};

let cachedRaw: string | null = null;
let cachedSnapshot: GuestStorageSnapshot = EMPTY_SNAPSHOT;

function readSnapshot(): GuestStorageSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSnapshot = EMPTY_SNAPSHOT;
      return EMPTY_SNAPSHOT;
    }
    if (raw === cachedRaw) return cachedSnapshot;

    const parsed = JSON.parse(raw) as Partial<GuestStorageSnapshot>;
    cachedRaw = raw;
    cachedSnapshot = {
      savedPaperIds: Array.isArray(parsed.savedPaperIds)
        ? parsed.savedPaperIds
        : [],
      savedPublications: Array.isArray(parsed.savedPublications)
        ? parsed.savedPublications
        : [],
      recentQueries: Array.isArray(parsed.recentQueries)
        ? parsed.recentQueries
        : [],
    };
    return cachedSnapshot;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function writeSnapshot(next: GuestStorageSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private browsing errors cleanly.
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

const GuestSessionContext = createContext<GuestSessionContextValue | null>(null);

export function GuestSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => EMPTY_SNAPSHOT
  );

  const value = useMemo<GuestSessionContextValue>(
    () => ({
      auth: {
        mode: "guest",
        isAuthenticated: false,
        optionalSignInReady: true,
      },
      savedPaperIds: snapshot.savedPaperIds,
      savedPublications: snapshot.savedPublications,
      recentQueries: snapshot.recentQueries,
      toggleSavedPaper: (paperId: string) => {
        const current = readSnapshot();
        const exists = current.savedPaperIds.includes(paperId);
        writeSnapshot({
          ...current,
          savedPaperIds: exists
            ? current.savedPaperIds.filter((id) => id !== paperId)
            : [...current.savedPaperIds, paperId],
        });
      },
      isPaperSaved: (paperId: string) =>
        snapshot.savedPaperIds.includes(paperId),
      toggleSavedPublication: (publication: AcademicPublication) => {
        const current = readSnapshot();
        const exists = current.savedPublications.some(
          (item) => item.id === publication.id
        );
        writeSnapshot({
          ...current,
          savedPublications: exists
            ? current.savedPublications.filter(
                (item) => item.id !== publication.id
              )
            : [publication, ...current.savedPublications],
        });
      },
      isPublicationSaved: (publicationId: string) =>
        snapshot.savedPublications.some((item) => item.id === publicationId),
      recordSearchQuery: (query: string) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        const current = readSnapshot();
        writeSnapshot({
          ...current,
          recentQueries: [
            trimmed,
            ...current.recentQueries.filter((item) => item !== trimmed),
          ].slice(0, 6),
        });
      },
      clearGuestHistory: () => {
        writeSnapshot(EMPTY_SNAPSHOT);
      },
    }),
    [snapshot]
  );

  return (
    <GuestSessionContext.Provider value={value}>
      {children}
    </GuestSessionContext.Provider>
  );
}

export function useGuestSession(): GuestSessionContextValue {
  const ctx = useContext(GuestSessionContext);
  if (!ctx) {
    throw new Error("useGuestSession must be used inside GuestSessionProvider");
  }
  return ctx;
}

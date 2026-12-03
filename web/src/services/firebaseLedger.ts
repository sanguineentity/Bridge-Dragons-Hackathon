import { getApp, getApps, initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import type { LedgerEntry, McpJob } from "../types";

export interface FirebaseLedgerHandle {
  mode: "firebase" | "local";
  subscribeLedger: (
    bridgeId: string,
    onEntries: (entries: LedgerEntry[]) => void
  ) => Unsubscribe;
  subscribeMcpJobs: (
    bridgeId: string,
    onJobs: (jobs: McpJob[]) => void
  ) => Unsubscribe;
  appendLedgerEntry: (bridgeId: string, entry: LedgerEntry) => Promise<void>;
}

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  if (!apiKey || !projectId) return null;

  return {
    apiKey,
    authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ?? `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ?? `${projectId}.firebasestorage.app`,
    appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ?? undefined,
  };
}

export function createFirebaseLedgerHandle(): FirebaseLedgerHandle {
  const config = getFirebaseConfig();
  if (!config) {
    return {
      mode: "local",
      subscribeLedger: () => () => {},
      subscribeMcpJobs: () => () => {},
      appendLedgerEntry: async () => {},
    };
  }

  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(config);
    const db = getFirestore(app);

    return {
      mode: "firebase",
      subscribeLedger: (bridgeId, onEntries) => {
        const q = query(
          collection(db, "bridges", bridgeId, "ledger"),
          orderBy("createdAt", "desc"),
          limit(25)
        );
        return onSnapshot(
          q,
          (snap) => {
            if (snap.empty) return;
            const list: LedgerEntry[] = snap.docs.map((doc) => {
              const d = doc.data();
              return {
                id: doc.id,
                timestamp: typeof d.timestamp === "string" ? d.timestamp : "Live UTC",
                actor: typeof d.dragon === "string" ? d.dragon : "The Ledger",
                category: (d.category as LedgerEntry["category"]) ?? "Selection",
                message: typeof d.action === "string" ? d.action : "",
              };
            });
            onEntries(list);
          },
          () => {
            // Gracefully stay in local seeded mode if offline or rules reject unauthenticated reads
          }
        );
      },
      subscribeMcpJobs: (bridgeId, onJobs) => {
        const q = query(
          collection(db, "bridges", bridgeId, "mcpJobs"),
          orderBy("updatedAt", "desc"),
          limit(10)
        );
        return onSnapshot(
          q,
          (snap) => {
            if (snap.empty) return;
            const list: McpJob[] = snap.docs.map((doc) => {
              const d = doc.data();
              return {
                id: doc.id,
                collection: "mcpJobs",
                bridgeId,
                command: typeof d.command === "string" ? d.command : "copilot mcpstart",
                dragon: (d.dragon as McpJob["dragon"]) ?? "ironmaw",
                status: (d.status as McpJob["status"]) ?? "queued",
                updatedAt: typeof d.timestamp === "string" ? d.timestamp : "Live",
                summary: typeof d.action === "string" ? d.action : "",
              };
            });
            onJobs(list);
          },
          () => {
            // Silent fallback to local seeded mcpJobs
          }
        );
      },
      appendLedgerEntry: async (bridgeId, entry) => {
        try {
          await addDoc(collection(db, "bridges", bridgeId, "ledger"), {
            dragon: entry.actor,
            action: entry.message,
            category: entry.category,
            timestamp: entry.timestamp,
            createdAt: serverTimestamp(),
          });
        } catch {
          // Local state already updated optimistically
        }
      },
    };
  } catch {
    return {
      mode: "local",
      subscribeLedger: () => () => {},
      subscribeMcpJobs: () => () => {},
      appendLedgerEntry: async () => {},
    };
  }
}

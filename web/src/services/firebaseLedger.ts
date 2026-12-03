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
import { getInitialLedgerForBridge, getInitialMcpJobsForBridge } from "../data/mockData";
import type { LedgerEntry, McpJob, McpJobParams } from "../types";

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
  enqueueMcpJob: (bridgeId: string, job: McpJob) => Promise<string | null>;
}

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  if (!apiKey || !projectId) return null;

  return {
    apiKey,
    authDomain:
      (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ??
      `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket:
      (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ??
      `${projectId}.firebasestorage.app`,
    appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ?? undefined,
  };
}

function formatFirestoreTimestamp(val: unknown, fallbackIso?: unknown): string {
  if (
    typeof val === "object" &&
    val !== null &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    try {
      return `${(val as { toDate: () => Date }).toDate().toISOString().slice(11, 19)} UTC`;
    } catch {
      return "Live UTC";
    }
  }
  if (
    typeof val === "object" &&
    val !== null &&
    "seconds" in val &&
    typeof (val as { seconds: number }).seconds === "number"
  ) {
    return `${new Date((val as { seconds: number }).seconds * 1000).toISOString().slice(11, 19)} UTC`;
  }
  if (typeof val === "string" && val.trim().length > 0) {
    const trimmed = val.trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(trimmed)) {
      return `${trimmed.slice(11, 19)} UTC`;
    }
    return trimmed;
  }
  if (typeof fallbackIso === "string" && fallbackIso.trim().length > 0) {
    const trimmed = fallbackIso.trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(trimmed)) {
      return `${trimmed.slice(11, 19)} UTC`;
    }
    return trimmed;
  }
  return "Live UTC";
}

function normalizeCategory(raw: unknown, source?: unknown): LedgerEntry["category"] {
  const valid: LedgerEntry["category"][] = [
    "Toolsmith",
    "Scenario",
    "MCP",
    "Selection",
    "Zen",
    "HelpRequest",
    "HumanSignoff",
    "Orchestrator",
  ];
  if (typeof raw === "string" && valid.includes(raw as LedgerEntry["category"])) {
    return raw as LedgerEntry["category"];
  }
  if (typeof source === "string" && source.includes("dragonOrchestrate")) {
    return "Orchestrator";
  }
  if (typeof source === "string" && source.includes("mcp")) {
    return "MCP";
  }
  return "Selection";
}

export function createFirebaseLedgerHandle(): FirebaseLedgerHandle {
  const config = getFirebaseConfig();
  if (!config) {
    return {
      mode: "local",
      subscribeLedger: (bridgeId, onEntries) => {
        onEntries(getInitialLedgerForBridge(bridgeId));
        return () => {};
      },
      subscribeMcpJobs: (bridgeId, onJobs) => {
        onJobs(getInitialMcpJobsForBridge(bridgeId));
        return () => {};
      },
      appendLedgerEntry: async () => {},
      enqueueMcpJob: async () => null,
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
          orderBy("timestamp", "desc"),
          limit(30)
        );
        return onSnapshot(
          q,
          (snap) => {
            if (snap.empty) {
              onEntries(getInitialLedgerForBridge(bridgeId));
              return;
            }
            const list: LedgerEntry[] = snap.docs.map((doc) => {
              const d = doc.data();
              const message =
                typeof d.action === "string" && d.action.trim().length > 0
                  ? d.action
                  : typeof d.narrative === "string"
                    ? d.narrative
                    : "";
              const provenance =
                typeof d.provenance === "string"
                  ? d.provenance
                  : typeof d.source === "string"
                    ? d.source
                    : undefined;
              return {
                id: doc.id,
                timestamp: formatFirestoreTimestamp(d.timestamp, d.recordedAtIso ?? d.createdAt),
                actor: typeof d.dragon === "string" ? d.dragon : "The Ledger",
                category: normalizeCategory(d.category, d.source),
                message,
                provenance,
              };
            });
            onEntries(list);
          },
          () => {
            onEntries(getInitialLedgerForBridge(bridgeId));
          }
        );
      },
      subscribeMcpJobs: (bridgeId, onJobs) => {
        const q = query(
          collection(db, "bridges", bridgeId, "mcpJobs"),
          orderBy("timestamp", "desc"),
          limit(12)
        );
        return onSnapshot(
          q,
          (snap) => {
            if (snap.empty) {
              onJobs(getInitialMcpJobsForBridge(bridgeId));
              return;
            }
            const list: McpJob[] = snap.docs.map((doc) => {
              const d = doc.data();
              const resultObj =
                typeof d.result === "object" && d.result !== null
                  ? (d.result as { summary?: unknown })
                  : null;
              const summary =
                typeof d.summary === "string" && d.summary.trim().length > 0
                  ? d.summary
                  : typeof resultObj?.summary === "string" && resultObj.summary.trim().length > 0
                    ? resultObj.summary
                    : typeof d.action === "string"
                      ? d.action
                      : "";
              return {
                id: doc.id,
                collection: "mcpJobs",
                bridgeId,
                command: typeof d.command === "string" ? d.command : "copilot mcpstart",
                dragon: (d.dragon as McpJob["dragon"]) ?? "ironmaw",
                status: (d.status as McpJob["status"]) ?? "queued",
                updatedAt: formatFirestoreTimestamp(d.updatedAt ?? d.timestamp, d.createdAt),
                summary,
                humanReviewRequired:
                  typeof d.humanReviewRequired === "boolean" ? d.humanReviewRequired : true,
                humanApproved: typeof d.humanApproved === "boolean" ? d.humanApproved : true,
                approvedBy: typeof d.approvedBy === "string" ? d.approvedBy : undefined,
                autoSaved: typeof d.autoSaved === "boolean" ? d.autoSaved : false,
                params:
                  typeof d.params === "object" && d.params !== null
                    ? (d.params as McpJobParams)
                    : undefined,
              };
            });
            onJobs(list);
          },
          () => {
            onJobs(getInitialMcpJobsForBridge(bridgeId));
          }
        );
      },
      appendLedgerEntry: async (bridgeId, entry) => {
        try {
          await addDoc(collection(db, "bridges", bridgeId, "ledger"), {
            dragon: (entry.actor || "The Ledger").slice(0, 64),
            action: (entry.message || "Ledger event").slice(0, 512),
            category: entry.category,
            provenance: entry.provenance ?? "hero-bridge-snbi.json",
            recordedAtIso: entry.timestamp,
            timestamp: serverTimestamp(),
            createdAt: serverTimestamp(),
            bridgeId: bridgeId.slice(0, 32),
          });
        } catch {
          // Local state already updated optimistically
        }
      },
      enqueueMcpJob: async (bridgeId, job) => {
        try {
          const ref = await addDoc(collection(db, "bridges", bridgeId, "mcpJobs"), {
            ...job,
            bridgeId: bridgeId.slice(0, 32),
            dragon: (job.dragon || "ironmaw").slice(0, 64),
            action: (job.summary || job.command || "Stage MicroStation DGN rehab").slice(0, 512),
            status: "queued",
            createdAt: serverTimestamp(),
            timestamp: serverTimestamp(),
            updatedAt: new Date().toISOString(),
            humanReviewRequired: true,
            humanApproved: true,
            autoSaved: false,
          });
          return ref.id;
        } catch {
          return null;
        }
      },
    };
  } catch {
    return {
      mode: "local",
      subscribeLedger: (bridgeId, onEntries) => {
        onEntries(getInitialLedgerForBridge(bridgeId));
        return () => {};
      },
      subscribeMcpJobs: (bridgeId, onJobs) => {
        onJobs(getInitialMcpJobsForBridge(bridgeId));
        return () => {};
      },
      appendLedgerEntry: async () => {},
      enqueueMcpJob: async () => null,
    };
  }
}

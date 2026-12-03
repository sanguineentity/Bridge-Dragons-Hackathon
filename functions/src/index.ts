import { getApps, initializeApp } from "firebase-admin/app";
import { onRequest } from "firebase-functions/v2/https";
import { handleDragonOrchestrateRequest } from "./dragonOrchestrate";
import { handleItwinProxyRequest } from "./itwinProxy";

if (!getApps().length) {
  initializeApp();
}

export const itwinProxy = onRequest(
  {
    cors: true,
    region: "us-central1",
    maxInstances: 10,
  },
  async (req, res) => {
    await handleItwinProxyRequest(req, res);
  }
);

export const dragonOrchestrate = onRequest(
  {
    cors: true,
    region: "us-central1",
    maxInstances: 10,
  },
  async (req, res) => {
    await handleDragonOrchestrateRequest(req, res);
  }
);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dragonOrchestrate = exports.itwinProxy = void 0;
const app_1 = require("firebase-admin/app");
const https_1 = require("firebase-functions/v2/https");
const dragonOrchestrate_1 = require("./dragonOrchestrate");
const itwinProxy_1 = require("./itwinProxy");
if (!(0, app_1.getApps)().length) {
    (0, app_1.initializeApp)();
}
exports.itwinProxy = (0, https_1.onRequest)({
    cors: true,
    region: "us-central1",
    maxInstances: 10,
}, async (req, res) => {
    await (0, itwinProxy_1.handleItwinProxyRequest)(req, res);
});
exports.dragonOrchestrate = (0, https_1.onRequest)({
    cors: true,
    region: "us-central1",
    maxInstances: 10,
}, async (req, res) => {
    await (0, dragonOrchestrate_1.handleDragonOrchestrateRequest)(req, res);
});
//# sourceMappingURL=index.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMeshTilesetUrl = buildMeshTilesetUrl;
exports.handleItwinProxyRequest = handleItwinProxyRequest;
const DEFAULT_TOKEN_URL = "https://ims.bentley.com/connect/token";
const DEFAULT_SCOPE = "itwin-platform";
const ITWIN_API_BASE = "https://api.bentley.com";
const TOKEN_CACHE_TTL_MS = 3500 * 1000;
let cachedToken = null;
function getItwinCredentials() {
    const clientId = (process.env.ITWIN_CLIENT_ID ?? "").trim();
    const clientSecret = (process.env.ITWIN_CLIENT_SECRET ?? "").trim();
    if (!clientId || !clientSecret) {
        return null;
    }
    return {
        clientId,
        clientSecret,
        tokenUrl: (process.env.ITWIN_TOKEN_URL ?? DEFAULT_TOKEN_URL).trim() || DEFAULT_TOKEN_URL,
        scope: (process.env.ITWIN_SCOPE ?? DEFAULT_SCOPE).trim() || DEFAULT_SCOPE,
    };
}
async function getServiceAccessToken(forceRefresh = false) {
    const creds = getItwinCredentials();
    if (!creds) {
        throw new Error("ITWIN_NOT_CONFIGURED");
    }
    const now = Date.now();
    if (!forceRefresh && cachedToken && now < cachedToken.expiresAtMs) {
        return cachedToken.accessToken;
    }
    const body = new URLSearchParams({
        grant_type: "client_credentials",
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
        scope: creds.scope,
    });
    const tokenRes = await fetch(creds.tokenUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
    });
    if (!tokenRes.ok) {
        cachedToken = null;
        throw new Error(`IMS_TOKEN_ERROR_${tokenRes.status}`);
    }
    const data = (await tokenRes.json());
    if (!data.access_token) {
        cachedToken = null;
        throw new Error("IMS_TOKEN_MISSING_ACCESS_TOKEN");
    }
    const expiresInMs = typeof data.expires_in === "number" && data.expires_in > 120
        ? Math.min(TOKEN_CACHE_TTL_MS, (data.expires_in - 100) * 1000)
        : TOKEN_CACHE_TTL_MS;
    cachedToken = {
        accessToken: data.access_token,
        expiresAtMs: now + expiresInMs,
    };
    return cachedToken.accessToken;
}
/**
 * Strips any browser-supplied Authorization/Cookie headers and injects the server-side Bearer token.
 * Retries once on 401 after refreshing the cached service token.
 */
async function fetchItwinWithRetry(upstreamUrl, extraHeaders = {}) {
    let token = await getServiceAccessToken(false);
    let res = await fetch(upstreamUrl, {
        method: "GET",
        headers: {
            ...extraHeaders,
            Authorization: `Bearer ${token}`,
        },
    });
    if (res.status === 401) {
        cachedToken = null;
        token = await getServiceAccessToken(true);
        res = await fetch(upstreamUrl, {
            method: "GET",
            headers: {
                ...extraHeaders,
                Authorization: `Bearer ${token}`,
            },
        });
    }
    return res;
}
/**
 * Builds `{baseUrl}/tileset.json?{SASKey}` from `_links.mesh.href` while preserving the exact SAS query string.
 */
function buildMeshTilesetUrl(meshHref) {
    const parsed = new URL(meshHref);
    const normalizedPath = parsed.pathname.endsWith("/")
        ? `${parsed.pathname}tileset.json`
        : `${parsed.pathname}/tileset.json`;
    return `${parsed.origin}${normalizedPath}${parsed.search}`;
}
function normalizeProxyPath(rawPath) {
    const stripped = rawPath.replace(/^\/api\/itwin(?=\/|$)/i, "");
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
}
function queryStringParam(req, key) {
    const val = req.query[key];
    if (typeof val === "string") {
        return val.trim();
    }
    if (Array.isArray(val) && typeof val[0] === "string") {
        return val[0].trim();
    }
    return "";
}
async function handleMeshExportLookup(req, res) {
    const iModelId = queryStringParam(req, "iModelId");
    const changesetId = queryStringParam(req, "changesetId");
    if (!iModelId || iModelId.toUpperCase() === "TBD") {
        res.status(400).json({
            error: "INVALID_IMODEL_ID",
            message: "Query parameter iModelId is required and must be a valid iTwin iModel UUID.",
        });
        return;
    }
    const upstream = new URL(`${ITWIN_API_BASE}/mesh-export/`);
    upstream.searchParams.set("iModelId", iModelId);
    upstream.searchParams.set("exportType", "3DTiles");
    if (changesetId) {
        upstream.searchParams.set("changesetId", changesetId);
    }
    const upstreamRes = await fetchItwinWithRetry(upstream.toString(), {
        Accept: "application/vnd.bentley.itwin-platform.v1+json",
        Prefer: "return=representation",
    });
    if (upstreamRes.status === 429) {
        const retryAfter = upstreamRes.headers.get("retry-after") ?? "15";
        res.setHeader("Retry-After", retryAfter);
        res.status(429).json({
            error: "RATE_LIMIT_EXCEEDED",
            retryAfterSeconds: Number(retryAfter) || 15,
        });
        return;
    }
    if (!upstreamRes.ok) {
        const errBody = (await upstreamRes.json().catch(() => ({})));
        res.status(upstreamRes.status).json({
            error: errBody.error?.code ?? "MESH_EXPORT_UPSTREAM_ERROR",
            message: errBody.error?.message ?? `iTwin Mesh Export returned HTTP ${upstreamRes.status}.`,
        });
        return;
    }
    const payload = (await upstreamRes.json());
    const exportsList = Array.isArray(payload.exports) ? payload.exports : [];
    const completeExport = exportsList.find((item) => item.request?.iModelId === iModelId &&
        item.request?.exportType === "3DTiles" &&
        item.status === "Complete" &&
        Boolean(item._links?.mesh?.href));
    if (completeExport && completeExport._links?.mesh?.href) {
        const tilesetUrl = buildMeshTilesetUrl(completeExport._links.mesh.href);
        res.status(200).json({
            status: "Complete",
            exportId: completeExport.id ?? null,
            displayName: completeExport.displayName ?? null,
            iModelId,
            changesetId: completeExport.request?.changesetId ?? "",
            tilesetUrl,
            expiresInSeconds: 3600,
            renewedAt: new Date().toISOString(),
        });
        return;
    }
    const invalidExport = exportsList.find((item) => item.request?.iModelId === iModelId && item.status === "Invalid");
    if (invalidExport) {
        res.status(422).json({
            status: "Invalid",
            exportId: invalidExport.id ?? null,
            displayName: invalidExport.displayName ?? null,
            iModelId,
            message: "Mesh Export failed with status Invalid. Verify iModel geometry and re-run export.",
        });
        return;
    }
    res.status(202).json({
        status: "Pending",
        iModelId,
        exportsCount: exportsList.length,
        retryAfterSeconds: 15,
        message: "No Complete 3DTiles export ready yet. Retry after 10-30 seconds.",
    });
}
async function forwardAllowlistedGet(upstreamUrl, res) {
    const upstreamRes = await fetchItwinWithRetry(upstreamUrl, {
        Accept: "application/vnd.bentley.itwin-platform.v2+json",
    });
    const text = await upstreamRes.text();
    res.status(upstreamRes.status);
    res.setHeader("Content-Type", upstreamRes.headers.get("content-type") ?? "application/json");
    res.send(text);
}
async function handleItwinProxyRequest(req, res) {
    if (req.method !== "GET") {
        res.status(405).json({
            error: "METHOD_NOT_ALLOWED",
            message: "itwinProxy only permits allowlisted GET operations.",
        });
        return;
    }
    const subPath = normalizeProxyPath(req.path || "/");
    const creds = getItwinCredentials();
    if (subPath === "/" || subPath === "/health" || subPath === "/status") {
        res.status(200).json({
            service: "itwinProxy",
            configured: Boolean(creds),
            tokenCacheActive: Boolean(cachedToken && Date.now() < cachedToken.expiresAtMs),
            fallbackMode: !creds,
            allowlistedRoutes: [
                "GET /api/itwin/health",
                "GET /api/itwin/users/me",
                "GET /api/itwin/itwins",
                "GET /api/itwin/imodels?iTwinId=<uuid>",
                "GET /api/itwin/mesh-export?iModelId=<uuid>[&changesetId=<id>]",
                "GET /api/itwin/mesh-export/tileset?iModelId=<uuid>[&changesetId=<id>]",
            ],
        });
        return;
    }
    if (!creds) {
        res.status(503).json({
            error: "ITWIN_NOT_CONFIGURED",
            message: "ITWIN_CLIENT_ID and ITWIN_CLIENT_SECRET environment variables are not configured on Cloud Functions. Use fast-loop .glb or CesiumJS procedural geometry fallback.",
            fallbackMode: true,
        });
        return;
    }
    try {
        if (subPath === "/users/me") {
            await forwardAllowlistedGet(`${ITWIN_API_BASE}/users/me`, res);
            return;
        }
        if (subPath === "/itwins") {
            const url = new URL(`${ITWIN_API_BASE}/itwins`);
            for (const param of ["displayName", "$top", "$skip", "subClass"]) {
                const value = queryStringParam(req, param);
                if (value) {
                    url.searchParams.set(param, value);
                }
            }
            await forwardAllowlistedGet(url.toString(), res);
            return;
        }
        if (subPath === "/imodels") {
            const iTwinId = queryStringParam(req, "iTwinId");
            if (!iTwinId) {
                res.status(400).json({
                    error: "MISSING_ITWIN_ID",
                    message: "Query parameter iTwinId is required for /imodels.",
                });
                return;
            }
            const url = new URL(`${ITWIN_API_BASE}/imodels`);
            url.searchParams.set("iTwinId", iTwinId);
            for (const param of ["$top", "$skip", "name"]) {
                const value = queryStringParam(req, param);
                if (value) {
                    url.searchParams.set(param, value);
                }
            }
            await forwardAllowlistedGet(url.toString(), res);
            return;
        }
        if (subPath === "/mesh-export" || subPath === "/mesh-export/tileset") {
            await handleMeshExportLookup(req, res);
            return;
        }
        res.status(403).json({
            error: "ROUTE_NOT_ALLOWLISTED",
            message: `Path '${subPath}' is not in the iTwin proxy allowlist.`,
        });
    }
    catch (err) {
        const code = err instanceof Error ? err.message : "ITWIN_PROXY_ERROR";
        console.error(`[itwinProxy] Upstream failure: ${code}`);
        res.status(502).json({
            error: "ITWIN_UPSTREAM_FAILURE",
            message: "Failed to communicate with Bentley iTwin Platform.",
            detail: code,
        });
    }
}
//# sourceMappingURL=itwinProxy.js.map
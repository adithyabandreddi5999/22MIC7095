"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeLogLevel = normalizeLogLevel;
exports.buildLogPayload = buildLogPayload;
exports.getBearerToken = getBearerToken;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
function normalizeLogLevel(level) {
    const allowed = ["debug", "info", "warn", "error", "fatal"];
    const normalized = level.toLowerCase();
    return allowed.includes(normalized) ? normalized : "info";
}
function buildLogPayload(stack, level, packageName, message) {
    return {
        stack,
        level,
        package: packageName,
        message,
    };
}
function getBearerToken() {
    const envToken = process.env.EVALUATION_ACCESS_TOKEN || process.env.LOGGING_BEARER_TOKEN || process.env.ACCESS_TOKEN;
    if (envToken) {
        return envToken;
    }
    const candidatePaths = [
        node_path_1.default.resolve(process.cwd(), "evaluation_credentials.json"),
        node_path_1.default.resolve(process.cwd(), "notification_app_be", "evaluation_credentials.json"),
        node_path_1.default.resolve(process.cwd(), "..", "notification_app_be", "evaluation_credentials.json"),
        node_path_1.default.resolve(__dirname, "..", "notification_app_be", "evaluation_credentials.json"),
        node_path_1.default.resolve(__dirname, "..", "evaluation_credentials.json"),
    ];
    for (const filePath of candidatePaths) {
        if (!node_fs_1.default.existsSync(filePath)) {
            continue;
        }
        try {
            const raw = node_fs_1.default.readFileSync(filePath, "utf8");
            const parsed = JSON.parse(raw);
            if (parsed.access_token) {
                return parsed.access_token;
            }
        }
        catch {
            // Ignore invalid or unreadable files and continue searching.
        }
    }
    throw new Error("Missing Bearer token. Set EVALUATION_ACCESS_TOKEN or create evaluation_credentials.json.");
}

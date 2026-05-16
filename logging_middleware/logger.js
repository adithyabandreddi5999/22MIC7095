"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Log = Log;
const api_1 = require("./api");
const utils_1 = require("./utils");
async function Log(stack, level, packageName, message) {
    try {
        const token = (0, utils_1.getBearerToken)();
        const payload = (0, utils_1.buildLogPayload)(stack, (0, utils_1.normalizeLogLevel)(level), packageName, message);
        await (0, api_1.postLog)(payload, token);
    }
    catch {
        // Logging must never break application flow.
    }
}

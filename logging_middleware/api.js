"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postLog = postLog;
const axios_1 = __importDefault(require("axios"));
const loggingClient = axios_1.default.create({
    baseURL: "http://4.224.186.213/evaluation-service",
    timeout: 15000,
});
async function postLog(payload, token) {
    await loggingClient.post("/logs", payload, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
}

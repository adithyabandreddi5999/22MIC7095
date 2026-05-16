export const config = {
  port: Number(process.env.PORT || 3000),
  evaluationBaseUrl: process.env.EVALUATION_API_BASE_URL || "http://4.224.186.213/evaluation-service",
};

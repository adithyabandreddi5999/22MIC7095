# Notification System Design

## Structure
- logging_middleware/
  - `logger.ts` - reusable async logging function using Axios and Bearer auth
  - `api.ts` - shared log API client
  - `utils.ts` - token resolution and payload helpers
- notification_app_be/
  - Express backend with routes, controllers, services, middleware, and utils
- vehicle_maintenance_scheduler/
  - CLI scheduler that fetches depots and vehicle tasks, then solves 0/1 knapsack

## Notification backend APIs
- GET `/notifications`
- PATCH `/notifications/:id/read`
- POST `/notifications/broadcast`
- DELETE `/notifications/:id`

## Stage 6 priority inbox
- Load notifications from the protected evaluation API
- Keep only unread notifications
- Score by type priority and recency
- Use a min heap to keep the top 10

## Scheduler
- Fetch depot data from `/evaluation-service/depots`
- Fetch vehicle data from `/evaluation-service/vehicles`
- Sum mechanic hours across depots
- Apply 0/1 dynamic programming to maximize impact
- Save responses and results under `vehicle_maintenance_scheduler/output/`

## Environment variables
- `EVALUATION_ACCESS_TOKEN`
- `EVALUATION_API_BASE_URL`
- `PORT`

## Screenshot locations
Save screenshots in:
- `vehicle_maintenance_scheduler/output/`

Use screenshots for:
- API response
- output file contents
- logs

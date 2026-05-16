# Vehicle Maintenance Scheduler

## What this folder contains
- Fetches depot data from the evaluation API
- Fetches vehicle data from the evaluation API
- Uses 0/1 knapsack dynamic programming to maximize impact within mechanic hours
- Writes API responses and results into the `output/` folder for screenshots

## Output files
- `output/depots-response.json`
- `output/vehicles-response.json`
- `output/knapsack-result.json`
- `output/summary.txt`

## Run
1. Install dependencies
2. Set `EVALUATION_ACCESS_TOKEN` or keep `notification_app_be/evaluation_credentials.json` available
3. Run `npm run dev` or `npm run build`

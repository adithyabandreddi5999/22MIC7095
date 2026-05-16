import "dotenv/config";
import app from "./app";
import { Log } from "../../logging_middleware/logger";

const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  void Log("backend", "info", "app", `Notification backend listening on port ${port}`);
});

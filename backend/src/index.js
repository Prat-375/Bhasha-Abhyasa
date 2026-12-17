// Entry point: load env, connect to the database, then start listening.
// The Express app itself lives in app.js so tests can use it without a server or a real database.
import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`[INFO] Server running on port ${PORT}`);
});

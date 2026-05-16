const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Routes import
const routes = require("./routes");

// ✅ API prefix (IMPORTANT)
app.use("/api", routes);

// ✅ MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/bookmyshow")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("DB Error:", err));

// ✅ Test route
app.get("/", (req, res) => {
  res.send("API running 🚀");
});

// ✅ 404 handler (important for clean API)
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ✅ Global error handler (bonus feature 💯)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server Error" });
});

// ✅ Server start
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🔥`);
});
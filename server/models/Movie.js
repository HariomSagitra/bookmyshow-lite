const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  duration: Number,
  genre: String,
  releaseDate: Date,
  cast: [String],
  language: String,
}, { timestamps: true });

module.exports = mongoose.model("Movie", movieSchema);
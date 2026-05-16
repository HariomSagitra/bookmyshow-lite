const router = require("express").Router();
const Movie = require("../models/Movie");
const Show = require("../models/Show");

// ✅ Create Movie
router.post("/movies", async (req, res) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json(movie);
  } catch (err) {
    console.log("Movie Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// ✅ Get All Movies
router.get("/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    console.log("Get Movies Error:", err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ Create Show (🔥 DEBUG VERSION)
router.post("/shows", async (req, res) => {
  try {
    console.log("Incoming Body:", req.body); // 🔥 debug

    const show = new Show(req.body);
    await show.save(); // 🔥 create ki jagah save

    res.status(201).json(show);
  } catch (err) {
    console.log("Show Error:", err); // 🔥 console me pura error dikhega
    res.status(400).json({ message: err.message });
  }
});

// ✅ Get All Shows
router.get("/shows", async (req, res) => {
  try {
    const shows = await Show.find().populate("movieId");
    res.json(shows);
  } catch (err) {
    console.log("Get Shows Error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
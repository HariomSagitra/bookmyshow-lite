const router = require("express").Router();
const Movie = require("../models/Movie");
const Show = require("../models/Show");

// ✅ Get Movies
// router.get("/movies", async (req, res) => {
//   try {
//     const movies = await Movie.find();
//     res.json(movies);
//   } catch (err) {
//     console.log("Get Movies Error:", err);
//     res.status(500).json({ message: err.message });
//   }
// });

router.get("/movies", async (req, res) => {
  try {
    let { page = 1, limit = 7, search = "" } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const query = {
      title: { $regex: search, $options: "i" } // 🔥 search support
    };

    const total = await Movie.countDocuments(query);

    const movies = await Movie.find(query)
      .sort({ createdAt: -1 }) // 🔥 latest first
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: movies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.log("Pagination Error:", err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get Shows by Movie
router.get("/shows/:movieId", async (req, res) => {
  try {
    const shows = await Show.find({ movieId: req.params.movieId });
    res.json(shows);
  } catch (err) {
    console.log("Get Shows Error:", err);
    res.status(500).json({ message: err.message });
  }
});


// 🔒 SEAT LOCK API
router.post("/seats/lock", async (req, res) => {
  try {
    const { showId, seats, userId } = req.body;

    if (!showId || !seats || !userId) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const show = await Show.findById(showId);

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    for (let seatNum of seats) {
      const seat = show.seats.find(s => s.seatNumber === seatNum);

      if (!seat) {
        return res.status(400).json({ message: `Seat ${seatNum} invalid` });
      }

      if (seat.isBooked) {
        return res.status(409).json({ message: `Seat ${seatNum} already booked` });
      }

      if (seat.lockedBy && seat.lockedBy !== userId) {
        return res.status(409).json({ message: `Seat ${seatNum} locked by another user` });
      }

      // ✅ lock
      seat.lockedBy = userId;
      seat.lockExpiry = new Date(Date.now() + 2 * 60 * 1000);
    }

    await show.save();

    res.json({ message: "Seats locked successfully" });

  } catch (err) {
    console.log("Lock Error:", err);
    res.status(500).json({ message: err.message });
  }
});


// 🎟️ BOOKING API (🔥 FINAL STEP)
router.post("/book", async (req, res) => {
  try {
    const { showId, seats, userId } = req.body;

    if (!showId || !seats || !userId) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const show = await Show.findById(showId);

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    // 🔍 VALIDATION
    for (let seatNum of seats) {
      const seat = show.seats.find(s => s.seatNumber === seatNum);

      if (!seat) {
        return res.status(400).json({ message: `Seat ${seatNum} invalid` });
      }

      if (seat.isBooked) {
        return res.status(409).json({ message: `Seat ${seatNum} already booked` });
      }

      if (seat.lockedBy && seat.lockedBy !== userId) {
        return res.status(409).json({ message: `Seat ${seatNum} locked by another user` });
      }
    }

    // 💰 PRICE CALCULATION
    let totalPrice = 0;

    seats.forEach(s => {
      if (s <= 10) totalPrice += 150;
      else if (s <= 20) totalPrice += 180;
      else totalPrice += 200;
    });

    // 🎟️ BOOK SEATS
    seats.forEach(seatNum => {
      const seat = show.seats.find(s => s.seatNumber === seatNum);
      seat.isBooked = true;
      seat.lockedBy = null;
      seat.lockExpiry = null;
    });

    await show.save();

    res.json({
      message: "Booking successful",
      seats,
      totalPrice
    });

  } catch (err) {
    console.log("Booking Error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
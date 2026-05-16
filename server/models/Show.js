const mongoose = require("mongoose");

const showSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  time: { type: String, required: true },
  totalSeats: { type: Number, default: 30 },

  seats: {
    type: [
      {
        seatNumber: Number,
        isBooked: { type: Boolean, default: false },
        lockedBy: { type: String, default: null },
        lockExpiry: { type: Date, default: null }
      }
    ],
    default: []
  }
});

// 🔥 NO next() VERSION (FIXED)
showSchema.pre("save", function () {
  if (!this.seats || this.seats.length === 0) {
    this.seats = [];

    for (let i = 1; i <= this.totalSeats; i++) {
      this.seats.push({
        seatNumber: i,
        isBooked: false,
        lockedBy: null,
        lockExpiry: null
      });
    }
  }
});

module.exports = mongoose.model("Show", showSchema);
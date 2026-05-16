const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  showId: mongoose.Schema.Types.ObjectId,
  movieId: mongoose.Schema.Types.ObjectId,
  userId: String,
  seats: [Number],
  totalPrice: Number
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
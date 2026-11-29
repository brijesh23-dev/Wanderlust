const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");

const parseDateRange = (checkIn, checkOut) => {
  const isDateOnly = (value) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;

  if (!isDateOnly(checkIn) || !isDateOnly(checkOut)) return null;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (start < today || end <= start) return null;
  return { start, end };
};

const checkAvailability = async (req, res) => {
  const { listingId } = req.params;
  const { checkIn, checkOut } = req.body;
  const dateRange = parseDateRange(checkIn, checkOut);
  if (!dateRange) {
    return res.status(400).json({
      success: false,
      message: "Choose a check-in date today or later and a later check-out date.",
    });
  }

  const listing = await Listing.findById(listingId);
  if (!listing) {
    return res.status(404).json({
      success: false,
      message: "Listing not found.",
    });
  }

  const isAvailable = await Booking.findOne({
    listing: listingId,
    status: { $ne: "cancelled" },
    checkIn: { $lt: dateRange.end },
    checkOut: { $gt: dateRange.start },
  });

  if (isAvailable) {
    return res.status(409).json({
      success: false,
      message: "Listing is Currently Unavailable",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Listing is available",
  });
};

const createBooking = async (req, res) => {
  const { listingId } = req.params;
  const { checkIn, checkOut } = req.body;
  const dateRange = parseDateRange(checkIn, checkOut);
  if (!dateRange) {
    req.flash("error", "Choose a check-in date today or later and a later check-out date.");
    return res.redirect(`/listings/${listingId}`);
  }

  const listing = await Listing.findById(listingId);
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  const isAvailable = await Booking.findOne({
    listing: listingId,
    status: { $ne: "cancelled" },
    checkIn: { $lt: dateRange.end },
    checkOut: { $gt: dateRange.start },
  });
  if (isAvailable) {
    req.flash("error", "Listing is currently unavailable for those dates.");
    return res.redirect(`/listings/${listingId}`);
  }

  const totalNights = (dateRange.end - dateRange.start) / (1000 * 60 * 60 * 24);
  await Booking.create({
    user: req.user._id,
    listing: listingId,
    checkIn: dateRange.start,
    checkOut: dateRange.end,
    totalPrice: totalNights * listing.price,
    status: "confirmed",
  });

  req.flash("success", "Your booking is confirmed.");
  return res.redirect("/bookings/my-bookings");
};

const myBookings = async (req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await Booking.updateMany(
    {
      user: req.user._id,
      status: "confirmed",
      checkOut: { $lt: today },
    },
    { $set: { status: "completed" } },
  );

  const bookings = await Booking.find({ user: req.user._id })
    .populate("listing")
    .sort({ checkIn: -1 });

  res.render("bookings/myBookings", { bookings, now: new Date() });
};

const cancelBooking = async (req, res) => {
  const booking = await Booking.findOneAndUpdate(
    {
      _id: req.params.bookingId,
      user: req.user._id,
      status: { $in: ["pending", "confirmed"] },
      checkIn: { $gt: new Date() },
    },
    { $set: { status: "cancelled" } },
    { new: true },
  );

  if (!booking) {
    req.flash("error", "This booking could not be found or is no longer cancellable.");
    return res.redirect("/bookings/my-bookings");
  }

  req.flash("success", "Your booking has been cancelled.");
  return res.redirect("/bookings/my-bookings");
};

module.exports = {
  checkAvailability,
  createBooking,
  myBookings,
  cancelBooking,
};

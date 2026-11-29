const express = require("express");
const bookingController = require("../controller/booking.js");
const { isLoggedIn } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");

const router = express.Router();

router.get(
  "/my-bookings",
  isLoggedIn,
  wrapAsync(bookingController.myBookings),
);

router.post(
  "/:bookingId/cancel",
  isLoggedIn,
  wrapAsync(bookingController.cancelBooking),
);

router.post(
  "/:listingId/availability",
  isLoggedIn,
  wrapAsync(bookingController.checkAvailability),
);

router.post(
  "/:listingId",
  isLoggedIn,
  wrapAsync(bookingController.createBooking),
);

module.exports = router;

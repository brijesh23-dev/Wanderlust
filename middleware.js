const Listing = require("./models/listing");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    if (req.baseUrl === "/bookings" && req.params.listingId) {
      req.session.redirectUrl = `/listings/${req.params.listingId}`;
    } else if (req.baseUrl === "/bookings" && req.params.bookingId) {
      req.session.redirectUrl = "/bookings/my-bookings";
    } else {
      req.session.redirectUrl = req.originalUrl;
    }
    req.flash("error", "Please log in to continue.");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  let listing = await Listing.findById(id);

  if (!listing.owner._id.equals(res.locals.Curruser._id)) {
    req.flash("error", "you are not owner of this listing !");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

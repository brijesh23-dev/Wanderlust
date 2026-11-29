const Listing = require("../models/listing");
const Review = require("../models/review.js");

module.exports.createReview = async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);
  await listing.save();
  await newReview.save();
  req.flash("success", "review  is added !");
  res.redirect(`/listings/${listing._id}`);
};

module.exports.destroyReview = async (req, res) => {
  let { id, reviewId } = req.params;
  const listing = await Listing.findById(id);
  const review = await Review.findById(reviewId);

  if (!listing || !review) {
    req.flash("error", "Review not found.");
    return res.redirect(`/listings/${id}`);
  }

  const isAuthor = review.author && review.author.equals(req.user._id);
  const isListingOwner = listing.owner.equals(req.user._id);
  if (!isAuthor && !isListingOwner) {
    req.flash("error", "You are not allowed to delete this review.");
    return res.redirect(`/listings/${id}`);
  }

  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  req.flash("success", "review  is deleted !");
  res.redirect(`/listings/${id}`);
};

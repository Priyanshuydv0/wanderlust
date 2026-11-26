const express = require("express");
const router = express.Router();
const listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapasync.js")
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const { isLoggedIn } = require("../middleware.js");
const { isAuthorized } = require("../middleware.js");
const controllListing=require("../controllers/listing.js");
const{storage}=require("../cloudinary.js")
const multer=require("multer");
const upload = multer({ storage });
const bookingController= require("../controllers/booking.js")


// joi validation for listing
const validateListings = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errmssg = error.details.map((err) => err.message).join(",");
        throw new ExpressError(400, errmssg);
    } else {
        next();
    }
}
//show all listings
router.get("/", wrapAsync(controllListing.index));
router.get("/filter/:category", wrapAsync(controllListing.category));


router.route("/new")
    .get(isLoggedIn, controllListing.newForm)
    .post( isLoggedIn, upload.single("url"), validateListings, wrapAsync(controllListing.addListing))




router.route("/:id/edit")
    .get( isLoggedIn, wrapAsync(isAuthorized), wrapAsync(controllListing.editGet))
    .put( isLoggedIn, wrapAsync(isAuthorized),upload.single("url"), validateListings, wrapAsync(controllListing.editPut));



router.get("/:id/", wrapAsync(controllListing.showListing));

// listing delete route
router.delete("/:id/delete", isLoggedIn, isAuthorized, wrapAsync(controllListing.deleteListing));

// Booking form: user selects dates and checks availability.
router.get(
  "/:id/book",
  isLoggedIn,
  wrapAsync(bookingController.showBookingForm)
);

// Final booking request: creates the booking transaction.
router.post(
  "/:id/bookings",
  isLoggedIn,
  wrapAsync(bookingController.createBooking)
);

router.get(
    "/bookings/history",
    isLoggedIn,
    wrapAsync(bookingController.myBookings)
)
router.delete(
    "/bookings/:id/cancel",
    isLoggedIn,
    wrapAsync(bookingController.myBookings)
)

module.exports = router;
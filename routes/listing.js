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
    .get( isLoggedIn, isAuthorized, wrapAsync(controllListing.editGet))
    .put( isLoggedIn, isAuthorized,upload.single("url"), validateListings, wrapAsync(controllListing.editPut));



router.get("/:id/", wrapAsync(controllListing.showListing));

// listing delete route
router.delete("/:id/delete", isLoggedIn, isAuthorized, wrapAsync(controllListing.deleteListing));

module.exports = router;
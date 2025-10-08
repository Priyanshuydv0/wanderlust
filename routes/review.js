const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapasync.js")
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema} = require("../schema.js");
const review = require("../models/review.js");
const listing = require("../models/listing.js");
const{IsReviewAuthor,isLoggedIn}=require("../middleware.js");
const reviewController=require("../controllers/review.js");


// joi  validation function for review
const validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errmssg=error.details.map((err)=>err.message).join(",");
        throw new ExpressError(400, errmssg);
    }else{
        next();
    }
}
// review post route
router.post("/reviews",validateReview,wrapAsync(reviewController.reviewPost));


// delete review route

router.delete("/review/:reviewid",isLoggedIn,IsReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports=router;
const listing=require("../models/listing.js");
const review=require("../models/review.js");
module.exports.reviewPost=async(req,res)=>{
    let {id}=req.params;
    let olisting= await listing.findById(id);
    let newReview=new review(req.body.review);
    console.log(newReview.raring)
    newReview.author=req.user._id;
    console.log(newReview);
     await newReview.save();
    olisting.reviews.push(newReview);
   
    await olisting.save();
    console.log("new review saved");
       req.flash("success","new review added");
    res.redirect(`/listings/${id}`)
}

module.exports.deleteReview=async(req,res)=>{
    let{id,reviewid}=req.params;
   let deletedrev=await review.findByIdAndDelete(reviewid);
   console.log(deletedrev);
   await listing.findByIdAndUpdate(id,{$pull:{reviews:reviewid}})
      req.flash("success","review deleted")
   res.redirect(`/listings/${id}`);

}
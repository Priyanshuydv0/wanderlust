const listing=require("./models/listing.js")
const review=require("./models/review.js")

module.exports.isLoggedIn=(req,res,next)=>{

    console.log(req.originalUrl)
    if(!req.isAuthenticated()){
        req.flash("error","you must be loggedin to do this");
     
    if (req.method === "GET") {
      req.session.redirectUrl = req.originalUrl;
    }
       return res.redirect("/login");
    }
    next();
}

module.exports.redirectUrl=(req,res,next)=>{
    if(req.session.redirectUrl){
        
     res.locals.redirectUrl=req.session.redirectUrl;
    }
    else{
        res.locals.redirectUrl="/listings";
    }
   next();
}

module.exports.isAuthorized=async(req,res,next)=>{
    let{id}=req.params;
    let foundlisting=await listing.findById(id);
    if(!foundlisting.owner.equals(req.user._id)){
        req.flash("error","you dont have access to do it");
        return res.redirect(`/listings/${id}`);
    }
    next();
}
module.exports.IsReviewAuthor=async(req,res,next)=>{
    let{id,reviewid}=req.params;
    let foundreview=await review.findById(reviewid);
    if(!foundreview.author.equals(res.locals.currUser._id)){
        req.flash("error","you dont have access to do it");
        return res.redirect(`/listings/${id}`);
    }
    next();
}
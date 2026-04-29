
const user=require("../models/user.js");

module.exports.signup=(req,res)=>{
    res.render("users/signup.ejs")
}

module.exports.signupPost=async(req,res)=>{
    try{
    const{username,email,password}=req.body;
    const newuser=new user({email,username});//Create a new user object with email + username.
    const registeruser=await user.register(newuser,password);//Use passport-local-mongoose’s .register() to hash the password and save the user to the database
    req.login(registeruser,(err)=>{//Its purpose is to establish a login session for a user without requiring them to manually call passport.authenticate() again.
        if(err){
            return next(err);
        }
        req.flash("success","welcome to wonderlust");
        res.redirect("/listings")
    })

   
    }
    catch(err){
        req.flash("error",err.message);
        res.redirect("/signup");
    }
  
}


module.exports.login=(req,res)=>{
    res.render("users/login.ejs");
}

module.exports.loginPost=async(req,res)=>{
    req.flash("success","welcome back");
    res.redirect(res.locals.redirectUrl);
}

module.exports.logout=(req,res)=>{
    req.logout((err)=>{
        if(err){
             return next(err);
        }

        req.flash("success","you are logged out");
        res.redirect("/listings");
       
    });
}
const express = require("express");
const wrapasync = require("../utils/wrapasync");
const router = express.Router();
const user = require("../models/user.js")
const passport = require("passport");
const { redirectUrl } = require("../middleware.js")
const userController = require("../controllers/users.js")
const apiLimiter=require("../apiLimitter.js");

// signup page
router.route("/signup")
    .get(userController.signup)
    .post(apiLimiter,wrapasync(userController.signupPost))


router.route("/login").
    get(userController.login)
    .post(apiLimiter,redirectUrl, passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }), wrapasync(userController.loginPost))


// logout
router.get("/logout", userController.logout);

module.exports = router;
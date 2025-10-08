const express = require("express");
const wrapasync = require("../utils/wrapasync");
const router = express.Router();
const user = require("../models/user.js")
const passport = require("passport");
const { redirectUrl } = require("../middleware.js")
const userController = require("../controllers/users.js")

// signup page
router.route("/signup")
    .get(userController.signup)
    .post(wrapasync(userController.signupPost))


router.route("/login").
    get(userController.login)
    .post(redirectUrl, passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }), wrapasync(userController.loginPost))


// logout
router.get("/logout", userController.logout);

module.exports = router;
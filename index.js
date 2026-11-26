if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const ExpressError = require("./utils/ExpressError.js");
const ejsMate = require("ejs-mate");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
var methodOverride = require('method-override');
const apiLimiter = require("./apiLimitter");
// const apiRoutes = require("./routes/apiRoutes");
const multer = require("multer");
// const upload = multer({ dest: 'uploads/' })
// const bookingRouter = require("./routes/booking.js");

// routers
const reviewRouter = require("./routes/review.js");
const listingRouter = require("./routes/listing.js");
const userRouter = require("./routes/user.js");

const session = require("express-session");
const mongoStore = require("connect-mongo"); //It allows Express sessions to be stored in MongoDB instead of memory.
app.use(methodOverride('_method'));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
let flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");
const RedisStore = require("connect-redis")(session);

const redis = require("./redis");




let dbUrl = process.env.ATLAS_DB_URL

main().then(() => {
    console.log("connection to db successful");
})
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect(dbUrl, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });;


}



app.set("trust proxy", 1);

app.use(
    session({
        store: new RedisStore({
            client: redis
        }),
        secret: "your-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60 // 1 hour
        }
    })
);

app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// passport.initialize() → boots up Passport.
// passport.session() → keeps users logged in across requests.
// passport.use(new LocalStrategy(User.authenticate())) → sets up login logic.
// passport.serializeUser() → decides what gets stored in session (user ID).
// passport.deserializeUser() → fetches full user data from that ID for each request.

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error")
    res.locals.currUser = req.user;
    next();
})

app.use("/listings", listingRouter);
app.use("/listings/:id", reviewRouter);
app.use("/bookings", listingRouter);
app.use("/", userRouter);








// express error handler for page not found
app.use((req, res, next) => {
    next(new ExpressError(404, "page not found"));
})

// express error handler
app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let { statusCode = 500, message = "something wrong" } = err;

    res.status(statusCode).render("listings/error", {
        message,
        statusCode
    });
});
app.listen("8080", () => {
    console.log("listening to port 8080");
})
const listing = require("../models/listing.js");
const axios = require("axios");
const redis = require("../redis.js");



module.exports.index = async (req, res) => {

    // 1. Check Redis first
    const cachedListings = await redis.get("listings:all");

    // 2. If data exists in Redis → CACHE HIT
    if (cachedListings) {
        console.log("CACHE HIT");

        const alllistings = JSON.parse(cachedListings);

        return res.render("listings/alllistings", { alllistings });
    }

    // 3. If data doesn't exist → CACHE MISS
    console.log("CACHE MISS");

    // 4. Get data from MongoDB
    const alllistings = await listing.find({});

    // 5. Store MongoDB result in Redis
    await redis.set(
        "listings:all",
        JSON.stringify(alllistings),
        "EX",
        60
    );

    // 6. Send data to EJS
    res.render("listings/alllistings", { alllistings });
};


module.exports.category = async (req, res) => {
    const { category } = req.params;

    // Create a unique Redis key for this category
    const key = `listings:category:${category}`;

    // Check Redis first
    const cachedListings = await redis.get(key);

    let listings;

    if (cachedListings) {
        // Cache HIT
        console.log("CATEGORY CACHE HIT");

        listings = JSON.parse(cachedListings);

    } else {
        // Cache MISS
        console.log("CATEGORY CACHE MISS");

        // Get data from MongoDB
        listings = await listing.find({ category });

        // Save category data in Redis for 60 seconds
        await redis.set(
            key,
            JSON.stringify(listings),
            "EX",
            60
        );
    }

    // If no listings found
    if (!listings.length) {
        req.flash("error", `No listings for ${category}`);
        return res.redirect("/listings");
    }

    res.render("listings/filterListing", {
        filterlisting: listings
    });
};



module.exports.newForm = (req, res) => {
    res.render("listings/new");
}



module.exports.addListing = async (req, res) => {
    let {
        title,
        description,
        price,
        location,
        country,
        category
    } = req.body;

    // create listing
    let newplace = new listing({
        title,
        description,
        price,
        location,
        country,
        category,
        owner: req.user._id
    });

    let saved = await newplace.save();

    // invalidate cache
    await invalidateListingCaches(category);

    req.flash("success", "new listing created");
    res.redirect("/listings");
};



module.exports.editGet = async (req, res) => {
    let { id } = req.params;
    let place = await listing.findById(id);
    console.log(place)
    if (!place) {
        req.flash("error", "this listing does not exist");
        return res.redirect("/listings");
    }
    let originalImage = place.image.url;
    console.log(originalImage)
    originalImage = originalImage.replace("/upload", "/upload/w_250");
    res.render("listings/edit", { place, originalImage })
}



module.exports.editPut = async (req, res) => {
    let { id } = req.params;

    let {
        title,
        description,
        price,
        location,
        country,
        category
    } = req.body;

    // 1. Get old listing
    const oldListing = await listing.findById(id);

    if (!oldListing) {
        req.flash("error", "this listing does not exist");
        return res.redirect("/listings");
    }

    // 2. Remember old category
    const oldCategory = oldListing.category;

    // 3. Update normal fields
    const updated = await listing.findByIdAndUpdate(
        id,
        {
            title,
            description,
            price,
            location,
            country,
            category
        },
        {
            new: true,
            runValidators: true
        }
    );

    // 4. If user uploaded a new image
    if (req.file) {
        const url = req.file.path;
        const filename = req.file.filename;

        updated.image = {
            filename,
            url
        };

        // 5. Save new image to MongoDB
        await updated.save();
    }

    // 6. Clear Redis caches
    await invalidateListingCaches(
        oldCategory,
        category
    );

    req.flash("success", "listing updated");

    res.redirect(`/listings/${id}`);
};


module.exports.showListing = async (req, res) => {
    console.log("show listing route")
    let { id } = req.params;
    let place = await listing.findById(id).populate(
        {
            path: "reviews",
            populate: {
                path: "author"
            }
        }
    ).populate("owner");
    if (!place) {
        console.log("listing doesnt exist")
        req.flash("error", "this listing does not exist");
        return res.redirect("/listings");
    }



    res.render("listings/show", { place });
}
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;

  const deletedListing = await listing.findById(id);

  if (!deletedListing) {
    req.flash("error", "this listing does not exist");
    return res.redirect("/listings");
  }

  const category = deletedListing.category;

  // Remove all bookings belonging to this listing.
  await Booking.deleteMany({ listing: id });

  // Your existing schema hook will delete its reviews.
  await listing.findByIdAndDelete(id);

  await invalidateListingCaches(category);

  req.flash("success", "listing and its bookings deleted");
  res.redirect("/listings");
};
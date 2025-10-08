const listing=require("../models/listing.js");
const axios=require("axios");


module.exports.index=async (req, res) => {
    let alllistings = await listing.find({});
    res.render("listings/alllistings", { alllistings });

}
module.exports.category = async (req, res) => {
    const { category } = req.params;
    const listings = await listing.find({ category });
    if (!listings.length) {
        req.flash("error", `No listings for ${category}`);
        return res.redirect("/listings");
    }
    console.log(listings[0]);
    res.render("listings/filterListing",{filterlisting:listings})
   
};


module.exports.newForm=(req, res) => {
    res.render("listings/new");
}

module.exports.addListing=async (req, res) => {
    let { title, description, price, location, country,category } = req.body;
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
  params: { q: `${location},${country}`, format: 'json' },
  headers: { 'User-Agent': 'wanderlustApp/1.0 (priyanshu@gmail.com)' }
});
const firstGeoCoding=response.data[0];
console.log(firstGeoCoding.lon,firstGeoCoding.lat);
console.log(category);
    let url=req.file.path;
    let filename=req.file.filename;
    let newplace = new listing({
        title: title,
        description: description,
        image: {
            filename: filename,
            url: url,
        },
        price: price,
        location: location,
        country: country,
        owner: req.user._id,
        category:category,
          geometry: {
      type: 'Point',
      coordinates: [firstGeoCoding.lon,firstGeoCoding.lat ] // Important: [lng, lat]
    }
    });
    let saved = await newplace.save();
    console.log(saved);
    req.flash("success", "new listing created")
    res.redirect("/listings");


}

module.exports.editGet=async (req, res) => {
    let { id } = req.params;
    let place = await listing.findById(id);
    console.log(place)
    if (!place) {
        req.flash("error", "this listing does not exist");
        return res.redirect("/listings");
    }
    let originalImage= place.image.url;
    console.log(originalImage)
   originalImage=originalImage.replace("/upload","/upload/w_250");
    res.render("listings/edit", { place,originalImage })
}

module.exports.editPut=async (req, res) => {
    let { id } = req.params;
    let { title, description, price, location, country ,category } = req.body;
   

    let updated = await listing.findByIdAndUpdate(
        { _id: id },
        {
            title: title,
            description: description,
            price: price,
            location: location,
            country: country,
            category:category,
           
        },
        {
            new: true,
            runValidators: true
        }
    )
  console.log(req.file)
    if(req.file){
         let url=req.file.path;
    let filename=req.file.filename;
      updated.image={filename:filename, url: url }
    }
    console.log(updated);
   
    req.flash("success", "listing updated")
    res.redirect(`/listings/${id}`);
}

module.exports.showListing=async (req, res) => {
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
        req.flash("error", "this listing does not exist");
        return res.redirect("/listings");
    }

  

    res.render("listings/show", { place });
}

module.exports.deleteListing=async (req, res) => {
    let { id } = req.params;
    await listing.findByIdAndDelete(id);
    console.log("deleted");
    req.flash("success", " listing deleted")
    res.redirect("/listings")
}
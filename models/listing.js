const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const review = require("./review.js");


const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },

  description: String,

  image: {
    filename: String,
    url: {
      type: String,
    },
  },

  price: Number,
  location: String,
  country: String,

  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "review",
    },
  ],

  owner: {
    type: Schema.Types.ObjectId,
    ref: "user",
  },

  category: {
    type: String,
    enum: [
      "trending",
      "rooms",
      "iconic-cities",
      "mountains",
      "castels",
      "pools",
      "campaign",
      "farms",
      "arctic",
      "domes",
      "boat",
    ],
    required: true,
  },

  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },

  // Internal field: used only to safely coordinate booking attempts.
  bookingVersion: {
    type: Number,
    default: 0,
  },
});

listingSchema.post("findOneAndDelete", async function (listing) {
  if (listing && listing.reviews.length) {
    await review.deleteMany({
      _id: { $in: listing.reviews },
    });
  }
});

const listing = mongoose.model("listing", listingSchema);

module.exports = listing;
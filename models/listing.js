const mongoose=require("mongoose");
const Schema=mongoose.Schema;


const review = require("./review.js");
const { required } = require("joi");

const listingSchema=new Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,
    image:{
        filename:String,
        url:{
            type:String,

        }
        
        
    },
    price:Number,
    location:String,
    country:String,
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"review",
        }
    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"user"
    },
    category:{
      type:String,
        enum:["trending","rooms","iconic-cities","mountains","castels","pools","campaign","farms","arctic","domes","boat"], 
        required:true, 
    },
     geometry: {
    type: {
      type: String,
      enum: ['Point'], // Must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }

});
listingSchema.post("findOneAndDelete", async function (listing) {
  if (listing && listing.reviews.length) {
    await review.deleteMany({ _id: { $in: listing.reviews } });
  }
});
const listing=mongoose.model("listing",listingSchema);
module.exports=listing;
const mongoose=require("mongoose");
const initData=require("./data.js");
const listing=require("../models/listing.js");



main().then(()=>{
    console.log("connection to db successful");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');


};
const initialise=async()=>{
    await listing.deleteMany({});
   initData.data= initData.data.map((ob)=>({...ob,owner:"68d7868452e2b039d0258d01"}));
    await listing.insertMany(initData.data);
    console.log("saved successfully")

}
initialise();
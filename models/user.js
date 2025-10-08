const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const PassportLocalMongoose=require("passport-local-mongoose");


const userSchema=new Schema({
    email:{
        type:String,
        required:true
    },
})
userSchema.plugin(PassportLocalMongoose); //That plugin line turns your userSchema into a full authentication-ready model with username/password handling, so you don’t have to implement hashing and login logic yourself.
module.exports=mongoose.model("user",userSchema);
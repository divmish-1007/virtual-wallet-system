import mongoose from "mongoose";

const user = new mongoose.Schema({
    firstName: {
        type:String,
        required:true
    },
    lastName: {
        type:String,
        required:true
    },    
    username:{
        type:String,
        required:true
    },
    password: {
        type:String,
        required:true 
    },
})

const accountSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    balance:{
        type: Number,
        required: true
    }
});

const UserModel = mongoose.model('User', user)
const AccountModel = mongoose.model('Account', accountSchema)

export { UserModel, AccountModel }
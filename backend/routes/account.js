import express from "express"
import { authMiddleware } from "../middleware.js"
import { AccountModel } from "../db.js"
import mongoose from "mongoose"
const accountRouter = express.Router()

accountRouter.get('/balance', authMiddleware, async (req, res) => {
    const account = await AccountModel.findOne({
        userId: req.userId
    }) 
    if (!account) {
        return res.json({
            message: "User not authenticated"
        })
    }

    res.json({
        balance: account.balance
    })
})

accountRouter.post('/transfer', authMiddleware, async(req, res) => {
    const session = await mongoose.startSession()

    session.startTransaction();
    const {to, amount} = req.body

    const account = await AccountModel.findOne({userId: req.userId}).session(session);

    if(!account || account.balance < amount){
        await session.abortTransaction()
        return res.status(400).json({
            message: "Insufficent Balance / Invalid account"
        })
    }

    const toAccount = await AccountModel.findOne({userId: to}).session(session)

    if(!toAccount){
        await session.abortTransaction()
        return res.status(400).json({
            message:"Receiver account is invalid"
        })
    }

    // Perform the transfer

    // 1. Withdrawing money from sender's bank account
    await AccountModel.updateOne({
        userId:req.userId
    },{
        $inc:{
            balance:-amount
        }
    }).session(session)

    // 2. Credited the money in receiver's bank account
    await AccountModel.updateOne({ userId:to },{$inc:{balance:amount}}).session(session)

    await session.commitTransaction()
    res.json({
        message:"Transfer successfully"
    })
})

export default accountRouter
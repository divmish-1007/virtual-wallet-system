import express from "express"
import zod from "zod"
import { JWT_SECRET } from "../config.js"
import jwt from "jsonwebtoken"
import { AccountModel, UserModel } from "../db.js"
import bcrypt from "bcrypt"
import { authMiddleware } from "../middleware.js"

const userRouter = express.Router()

// SignUp end point

const signupBody = zod.object({
    username: zod.string().email(),
    password: zod.string(),
    firstName: zod.string(),
    lastName: zod.string()
})


userRouter.post('/signup', async (req, res) => {

    const parsed = signupBody.safeParse(req.body)

    if (!parsed.success) {
        return res.status(411).json({
            message: "Email already taken / Incorrect inputs",
            error: parsed.error
        })
    }
    const { username, password, firstName, lastName } = parsed.data

    // Example Data:
    // "username":"shreeekanttiwari@tasc.com",
    // "password":"SuchhiShree",
    // "firstName":"ShreeKant",
    // "lastName":"Tiwari"
    // token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTQzZjAwZmI2NDJkYWVjOWFiZjU0MzkiLCJpYXQiOjE3NjYwNjAwNDd9.XqR3gdeGwo_5Kf68zqCPm52xB02MURgRXx8RhY_mwrY"

    const existingUser = await UserModel.findOne({
        username
    })
    if (existingUser) {
        return res.status(411).json({
            message: "Email already taken / Incorrect inputs"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await UserModel.create({
        username,
        password: hashedPassword,
        firstName,
        lastName
    })
    const userId = user._id

    await AccountModel.create({
        userId: userId,
        balance: 1 + Math.random()*10000
    })

    const token = jwt.sign({
        userId
    }, JWT_SECRET)

    res.status(200).json({
        message: "User created successfully",
        token: token
    })
}) 

// Signin End Point

const signinBody = zod.object({
    username: zod.string().email(),
    password: zod.string()
})

userRouter.post('/signin', async (req, res) => {

    const parsed = signinBody.safeParse(req.body)

    if (!parsed.success) {
        return res.status(411).json({
            message: "Email already taken / Incorrect inputs",
            error: parsed.error
        })
    }

    const { username, password } = parsed.data

    const user = await UserModel.findOne({
        username
    })

    if (!user) {
        return res.status(401).json({
            message: "User not found with the above username"
        })
    }

    const passwordMatched = await bcrypt.compare(password, user.password)

    if (!passwordMatched) {
        return res.status(411).json({
            message: "Password did not matched"
        })
    }
    const userId = user._id
    const token = jwt.sign({
        userId
    }, JWT_SECRET)

    res.status(200).json({
        message: "Login Succesfully",
        token: token
    })
})

// me end point 

userRouter.get('/me', authMiddleware, async (req, res) => {
    try{
        const user = await UserModel.findById(req.userId).select(
            "_id firstName lastName username"
        )

        if(!user){
            return res.status(404).json({
                message: "User not found"
            })
        }

        res.json({
            user
        })
    } catch(err){
        res.status(500).json({
            message: "server error"
        })
    }
})

// Update(PUT) end point for user details

const updateBody = zod.object({
    password:zod.string(),
    firstName:zod.string(),
    lastName:zod.string()
})

userRouter.put('/', authMiddleware, async (req, res) => {
    const parsed = updateBody.safeParse(req.body)

    if(!parsed.success){
        return res.json({
            message:"Invalid input"
        })
    }


    const dataTobeUpdated = parsed.data

    dataTobeUpdated.password = await bcrypt.hash(dataTobeUpdated.password, 10)

    const result = await UserModel.updateOne( {
        _id: req.userId
    }, dataTobeUpdated)

    if(result.matchedCount === 0){
        return res.status(404).json({
            message:"user not found"
        })
    }
    
    res.json({
        message:"Updated successfully"
    })
})

// Details of the user with specific search

userRouter.get('/bulk', async (req, res) => {
    const filter = req.query.filter || ""

    const users = await UserModel.find({
        $or:[{
            firstName:{
                "$regex": filter
            }
        }, {
            lastName:{
                "$regex": filter
            }
        }]
    })

    res.json({
        user: users.map(user =>({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    })
})

export default userRouter


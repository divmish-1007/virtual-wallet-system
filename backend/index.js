import express from "express";
import rootRouter from "./routes/index.js"
import cors from "cors"

import { MONGO_URL } from "./config.js";
import mongoose from "mongoose";


const app = express()
app.use(cors())
app.use(express.json())

mongoose.connect(MONGO_URL)

app.use('/api/v1', rootRouter)

app.listen(3030)
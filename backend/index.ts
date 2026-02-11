import express from "express";
import authRoutes from "./routes/authRoute"
import adminRoutes from "./routes/adminRoute";
import userRoutes from "./routes/userRoutes";
import storeOwnerRoutes from "./routes/storeOwnerRoute";

import cors from "cors";
import cookieParser from "cookie-parser";



const app=express();
const port=3000;


app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(cookieParser());
app.use(express.json());


app.get("/",(req,res)=>{
    res.json({
        "msg":"welcome to our app"
    })
})

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/store-owner", storeOwnerRoutes);



app.listen(port,()=>{
    console.log("port started")
})
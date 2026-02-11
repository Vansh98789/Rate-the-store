import { Router } from "express";
import { signup, signin, logout } from "../controller/authController";
import {authMiddleware} from "../middleware/authMiddleware"

const router = Router();

router.post("/signup", signup);

router.post("/signin", signin);

router.post("/logout", authMiddleware, logout);

export default router;

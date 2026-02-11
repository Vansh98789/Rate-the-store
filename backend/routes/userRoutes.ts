import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  getStores,
  submitRating,
  updatePassword,
} from "../controller/userController";

const router = Router();

router.use(authMiddleware, authorize("user"));

router.get("/stores", getStores);

router.post("/ratings", submitRating);

router.put("/password", updatePassword);

export default router;

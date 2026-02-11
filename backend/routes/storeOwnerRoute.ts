import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { getOwnerDashboard, updatePassword } from "../controller/storeController";

const router = Router();

router.use(authMiddleware, authorize("store_owner"));

router.get("/dashboard", getOwnerDashboard);

router.put("/password", updatePassword);

export default router;

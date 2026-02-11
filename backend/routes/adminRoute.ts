import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  getDashboardStats,
  addUser,
  getUsers,
  getStores,
  addStore,
} from "../controller/adminController";

const router = Router();

router.use(authMiddleware, authorize("admin"));

router.get("/dashboard", getDashboardStats);

router.get("/users", getUsers);
router.post("/users", addUser);

router.get("/stores", getStores);
router.post("/stores", addStore);

export default router;

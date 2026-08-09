import { Router } from "express";
import * as farmerController from "./farmer.controller"
const router  = Router();

router.post("/" , farmerController.createProfile);
router.get("/dashboard/:id" ,farmerController.getDashboardData )

export default router ;
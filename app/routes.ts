import Router from "express";
import userRoutes from "./modules/farmar/farmer.routes"
const router  = Router();
// import notificationRoutes from "./modules/notifications/notification.routes"
import marketRoutes from "./modules/market/market.routes"

router.use("/user" , userRoutes);
router.use("/market" , marketRoutes)
// router.use("/notification" , notificationRoutes);

export default router ;

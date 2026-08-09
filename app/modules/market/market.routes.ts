import { Router } from "express";
import { getMarketAdvice } from "./market.controller";
const router = Router();

router.get("/market-advice/:id", getMarketAdvice);

export default router;
import type  { Request, Response } from "express";
import { fetchMandiPrices } from "./market.service";
import expressAsyncHandler from "express-async-handler";
import * as farmerService from "../farmar/farmer.service"
import { getLocationFromLatLng } from "../../utils/getState";

export const getMarketAdvice = 
expressAsyncHandler (
async (req: Request, res: Response) => {
  try {

    const farmData = await farmerService.getProfile(req.params.id);
    if (!farmData) {
      res.status(404).json({
        success: false,
        message: "Farmer profile not found",
      });
      return;
    }
    const locationInfo =  await getLocationFromLatLng(farmData.location?.lat, farmData.location?.lon);
    console.log("location info debbuging" , locationInfo)
const mandiResults = await Promise.all(
  (farmData.crops || []).map((crop: string) =>
    fetchMandiPrices(
      locationInfo.state,
      locationInfo.district,
      crop
    )
  )
);
    // console.log("mandiData debbuging " , mandiResults);
   

    const harvestTips = [
      {
        title: "Optimal Harvest Window",
        description: "Harvest between 4–6 AM for best quality",
      },
      {
        title: "Mandi Selection",
        description: "Higher prices available in nearby mandis",
      },
      {
        title: "Price Forecast",
        description: "Prices stable for next 10–15 days",
      },
    ];

    res.json({
      success: true,
      message: "Market advice fetched successfully",
      data: {
        farm: farmData,
        mandiResults,
        harvestTips,
        recommendation: {
          bestMandi: mandiResults.find((m: any) => m.featured),
          expectedRevenue: mandiResults[0]?.expectedEarnings,
          nextAlert: "WhatsApp reminder 7 days before harvest",
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch market advice",
      error: error.message,
    });
  }
}
);

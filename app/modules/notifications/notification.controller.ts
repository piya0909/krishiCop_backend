import { getCropGuidance, getRecommendedCrops } from "../../common/service/cropGuidance.service";
import { sendCropRecommendations } from "./notification.service";
import expressAsyncHandler from "express-async-handler";
import type {Request , Response} from  "express";
import { createResponse } from "../../common/helper/response.helper";
import { sendWeatherAlert } from "./notification.service";
import { sendDailyCropUpdate } from "./notification.service";
export const sendNotification = expressAsyncHandler(

 async (req : Request , res : Response) =>{
    const { farmerPhone, farmerName, weather, soil, farmSize, budget } = req.body;
    const recommendations = await getRecommendedCrops(weather, soil, farmSize, budget);
    const result = await sendCropRecommendations(
      farmerPhone,
      farmerName,
      recommendations
    );

    res.send(createResponse(result , "send success.."))
 }
)

export const sendWeatherAlerts = expressAsyncHandler(async ( req : Request , res:Response)=>{
      const { farmerPhone, farmerName, weather, affectedCrops } = req.body;

    const result = await sendWeatherAlert(
      farmerPhone,
      farmerName,
      weather,
      affectedCrops || []
    );

    res.send(createResponse(result , "send success.."))
});

export const sendDailyResports = expressAsyncHandler (
    async (req:Request , res:Response)=>{
        const { farmerPhone, farmerName, crops, weather, soil } = req.body;

    const guidance = await getCropGuidance(crops, weather, soil);
    const result = await sendDailyCropUpdate(farmerPhone, farmerName, guidance);
    const data = {guidance , result};

    res.send( createResponse(result , "success..."))
    }
)




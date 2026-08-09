import * as  farmerService from "./farmer.service"
import expressAsyncHandler from "express-async-handler"
import type { Request , Response  } from "express"
import { createResponse } from "../../common/helper/response.helper";
import createHttpError from "http-errors";
import { getWeatherData } from "../../common/service/weather.service";
import { getSoilData } from "../../common/service/soil.service";
import { getCropGuidance, getRecommendedCrops } from "../../common/service/cropGuidance.service";

export const createProfile = expressAsyncHandler(
    async (req : Request , res : Response ) =>{
        const result = await farmerService.createProfile(req.body);
        res.send(createResponse(result , "Farmer profile created.."))
    }
)

export const getDashboardData = expressAsyncHandler(
    async(req:Request , res :Response)=>{
        const farmer = await farmerService.getProfile(req.params.id);
        console.log("farmer dubugging " , farmer);
        if(!farmer) throw createHttpError(404 , "not found..");

        const {lat , lon} = farmer.location ;
        console.log("before the all the data");
        const weather = await getWeatherData(lat , lon);
        console.log("before the soil");
        const soil  = await getSoilData(lat , lon);
        console.log("before the crop recc..")
        const guidance = await getCropGuidance(farmer.crops , weather ,soil);
        const reccomandCrops = await getRecommendedCrops(weather , soil , farmer.farmSize , farmer.budget)
    
        const result = {
            farmer : farmer.name ,
            location : farmer.location ,
            weather ,
            soil , 
            guidance ,
            reccomandCrops
        }

        console.log("we hitting the result after the all the process " , result);
    
        res.send(createResponse(result , "fetch success..."))
    }
)


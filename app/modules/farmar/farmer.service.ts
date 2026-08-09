import { farmerDto } from "./farmer.dto";
import farmerSchema from "./farmer.schema";

export const createProfile = async (data : farmerDto) =>{
    const result = await farmerSchema.create(data);
    return result ;
}

export const getProfile = async (id : string) =>
{
    const result = await farmerSchema.findById(id);
    return result ;
} 
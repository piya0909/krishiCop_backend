import mongoose  from "mongoose";
import { farmerDto } from "./farmer.dto";

const schema = mongoose.Schema ;

const farmerSchema = new schema<farmerDto>({
    name : {type : String , required : true},
    phone : {type : String , required : true},
    farmSize : {type : Number , required : true},
    irrigation : {type : String , required : true} ,
     crops: {
      type: [String], // ["Sugarcane", "Cotton"]
      required: true,
    },
    budget : {type : Number , required : true},
    location : {
        lat : Number ,
        lon : Number
    }
}) ;

export default mongoose.model("Farmer" , farmerSchema);
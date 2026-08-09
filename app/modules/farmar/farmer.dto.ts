import { BaseSchema } from "../../common/dto/bsse.dto";

export interface farmerDto {
 name : string ;
 phone : string ;
 crops : [string] ;
 farmSize : Number | number ;
 irrigation : string ;

 budget : Number | number ;
 location : {
    lat : number ;
    lon : number ;
 }
}
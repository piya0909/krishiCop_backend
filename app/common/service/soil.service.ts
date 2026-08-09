import { fetchWeatherApi } from "openmeteo";

export const getSoilData = async (lat: number, lon: number) => {
  const params = {
    latitude: lat,
    longitude: lon,
    hourly: [
      "soil_temperature_0cm",
      "soil_moisture_0_to_1cm"
    ]
  };

  const url = "https://api.open-meteo.com/v1/forecast";

  try {
    console.log("Fetching soil data via Open-Meteo SDK...");

    const responses = await fetchWeatherApi(url, params);
    const response = responses[0];
    const hourly = response.hourly()!;

    // Index based on the order in params.hourly
    const soilTempArray = hourly.variables(0)!.valuesArray();
    const soilMoistArray = hourly.variables(1)!.valuesArray();

    const soilTemperature = soilTempArray ? (soilTempArray[0] ?? 22) : 22;       // First hour
    const soilMoisture = soilMoistArray ? (soilMoistArray[0] ?? 0.20) : 0.20;       // First hour

    console.log("Soil temperature:", soilTemperature);
    console.log("Soil moisture:", soilMoisture);

    return {
      temperature: soilTemperature,
      moisture: soilMoisture,
      texture: "Loamy"
    };
  } catch (err: any) {
    console.error("SOIL API ERROR:", {
      message: err.message,
      code: err.code,
      status: err.response?.status,
      response: err.response?.data
    });

    console.warn("Using fallback soil data.");
    return {
      temperature: 22,
      moisture: 0.20,
      texture: "Loamy"
    };
  }
};

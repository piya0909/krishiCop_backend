import axios from "axios";

export const getWeatherData = async (lat: number, lon: number) => {
  try {
    console.log("WEATHER KEY:", process.env.WEATHER_KEY);

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_KEY}&units=metric`;

    console.log("Weather URL:", url);

    const { data } = await axios.get(url);
    console.log("Weather API Response:", data);

    return {
      temperature: data.main.temp,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      conditions: data.weather[0].description
    };
  } catch (err: any) {
    console.log("WEATHER API ERROR:", err.response?.data || err.message);
    throw err;
  }
};

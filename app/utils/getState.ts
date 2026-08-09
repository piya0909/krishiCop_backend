import axios from "axios";

export const getLocationFromLatLng = async (lat: number | undefined, lon: number | undefined) => {
  const response = await axios.get(
    "https://nominatim.openstreetmap.org/reverse",
    {
      params: {
        lat,
        lon,
        format: "json",
      },
      headers: {
        "User-Agent": "krishi-cop-app", // required by Nominatim
      },
    }
  );

  const address = response.data.address;

  return {
    state: address.state,
    district:
      address.county ||
      address.state_district ||
      address.city ||
      address.town,
  };
};

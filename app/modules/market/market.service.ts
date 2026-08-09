import axios from "axios";
import { calculateDistanceKm } from "../../utils/distance.util";

export const fetchMandiPrices = async (state: string, district: string, commodity: string) => {
  try {
    console.log("Fetching mandi prices for:", { state, district, commodity });
    
    // Build filter query - ensure parameters are strings
    const filters = [];
    
    if (state && typeof state === 'string') {
      filters.push(`state:"${state.trim()}"`);
    }
    
    if (district && typeof district === 'string') {
      filters.push(`district:"${district.trim()}"`);
    }
    
    if (commodity && typeof commodity === 'string') {
      filters.push(`commodity:"${commodity.trim()}"`);
    }
    
    const filterQuery = filters.length > 0 ? filters.join(" AND ") : undefined;
    
    console.log("Filter query:", filterQuery);
    
    const params: any = {
      "api-key": process.env.DATA_GOV_API_KEY,
      format: "json",
      limit: 100,
      offset: 0
    };
    
    // Only add filters if we have a valid query
    if (filterQuery) {
      params["filters"] = filterQuery;
    }
    
    const response = await axios.get(
      "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
      {
        params,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      }
    );

    console.log("API Response status:", response.status);
    
    // Check if we have valid response data
    if (!response.data || response.status !== 200) {
      console.error("Invalid API response:", response.data);
      // return getMockData(state, district, commodity);
    }
    
    // Check for error message in response
    if (response.data.message && response.data.status === 'error') {
      console.error("API returned error:", response.data.message);
      // return getMockData(state, district, commodity);
    }
    
    // Check if we have records
    if (!response.data.records || response.data.records.length === 0) {
      console.log(`No data found for state: ${state}, district: ${district}, commodity: ${commodity}`);
      // return getMockData(state, district, commodity);
    }

    console.log(`Found ${response.data.records.length} records`);
    
    // Process the records
    return response.data.records.slice(0, 5).map((item: any, index: number) => {
      // Try multiple possible price fields
      let price = 2800; // Default fallback
      
      if (item.modal_price) {
        price = Number(item.modal_price);
      } else if (item.min_price) {
        price = Number(item.min_price);
      } else if (item.max_price) {
        price = Number(item.max_price);
      }
      
      // Ensure price is a valid number
      if (isNaN(price) || price <= 0) {
        price = 2800;
      }
      
      const marketName = item.market || item.market_center || "Unknown Market";
      const arrivalDate = item.arrival_date || item.date || "Recently";
      
      return {
        name: `${marketName} Mandi`,
        distance: `${calculateDistanceKm()} km`,
        price: `₹${price}/quintal`,
        quality: price > 3000 ? "A+ Grade" : price > 2500 ? "A Grade" : "B Grade",
        lastUpdate: formatDate(arrivalDate),
        advantage: price > 3000 ? "₹200/quintal more" : price > 2500 ? "₹50/quintal more" : null,
        featured: index === 0,
        expectedEarnings: Math.round(price * 25), // approx for 5 acres
        originalData: item // Keep for debugging
      };
    });
  } catch (error: any) {
    console.error("Error fetching mandi prices:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    // Return mock data for testing if API fails
    return getMockData(state, district, commodity);
  }
};

// Helper function to format dates
const formatDate = (dateString: string): string => {
  if (!dateString || dateString === "Recently") return "Recently";
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

// Fallback mock data function
const getMockData = (state: string, district: string, commodity: string) => {
  console.log("Using mock data for:", { state, district, commodity });
  
  const mockPrices = [3200, 2950, 3100, 2850, 3050];
  
  return mockPrices.map((price, index) => ({
    name: `${district || state || 'Local'} Mandi ${index + 1}`,
    distance: `${(index + 1) * 5} km`,
    price: `₹${price}/quintal`,
    quality: price > 3000 ? "A+ Grade" : price > 2500 ? "A Grade" : "B Grade",
    lastUpdate: `${index + 1} hour${index > 0 ? 's' : ''} ago`,
    advantage: price > 3000 ? "₹200/quintal more" : price > 2500 ? "₹50/quintal more" : null,
    featured: index === 0,
    expectedEarnings: price * 25,
    isMockData: true
  }));
};
import mongoose from "mongoose";

export const initDB = async (): Promise<boolean> => {
  const mongodbUri = process.env.MONGO_URI ?? "";

  if (!mongodbUri) {
    console.warn("MongoDB DB URI not found!");
    return false;
  }
  mongoose.set("strictQuery", false);
  try {
    await mongoose.connect(mongodbUri);
    console.log("DB Connected!");
    return true;
  } catch (err: any) {
    console.error("MongoDB Connection Warning:", err.message || err);
    console.warn("App starting - database operations will retry or run when DB network is available.");
    return false;
  }
};
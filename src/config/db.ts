import mongoose from "mongoose";
import { handleErrorData } from "../middleware/ErrorMiddleware.js";

export const ConnectDB = async () => {
  try {
    const MONGO_URI =
      process.env.MONGO_URI || "mongodb://localhost:27017/shivamkushwah";
    await mongoose.connect(MONGO_URI);
    console.log(`Database Connected Successfully`);
  } catch (error) {
    handleErrorData(error || "Error on Connect DB");
    process.exit(1);
  }
};

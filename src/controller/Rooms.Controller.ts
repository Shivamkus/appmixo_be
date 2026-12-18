import { ErrorData, SuccessData } from "../middleware/ErrorMiddleware.js";
import { roomModel } from "../models/Room.Schema.js";
import type { Request, Response } from "express";

export const GetAllRooms = async (req: Request, res: Response) => {
  try {
    const rooms = await roomModel.find().select({ description: 1, name: 1 });
    return SuccessData(res, rooms, 200, "Success");
  } catch (error: unknown) {
    return ErrorData(res, error, 500);
  }
};

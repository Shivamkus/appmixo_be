import { ErrorData, SuccessData } from "../middleware/ErrorMiddleware.js";
import type { Request, Response } from "express";
import { bookingModel } from "../models/Booking.Schema.js";
import { BookingValidations } from "../validations/Booking.Validations.js";
import { roomModel } from "../models/Room.Schema.js";
import mongoose from "mongoose";

export const CreateBooking = async (req: Request, res: Response) => {
  try {
    const { error, value } = BookingValidations.validate(req.body);
    if (error) {
      return ErrorData(res, error, 400);
    }
    const { roomId, userEmail, startTime, endTime } = value;
    const room = await roomModel.findById(roomId);
    if (!room) {
      return ErrorData(res, new Error("Room Data Not Found"), 404);
    }
    const checkBooking = await bookingModel.find({
      roomId: roomId,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });
    const getTime = (time: String | any) => {
      if (!time) return "";
      const isoString =
        time instanceof Date ? time.toISOString() : String(time);
      return isoString.split("T")[1]?.slice(0, 5) ?? "";
    };

    if (checkBooking && checkBooking.length) {
      return ErrorData(
        res,
        new Error(
          `Room is Unavailable from ${getTime(startTime)} to ${getTime(endTime)}`,
        ),
        400,
      );
    }
    const bookingData = await bookingModel.create({
      roomId,
      userEmail: userEmail.trim().toLowerCase(),
      startTime,
      endTime,
    });

    return SuccessData(res, bookingData, 201, "Booking created successfully");
  } catch (error: unknown) {
    return ErrorData(res, error, 500);
  }
};

export const GetAllBookings = async (req: Request, res: Response) => {
  try {
    const limit = Math.max(1, Number(req.query.limit) || 10);
    const page = Math.max(1, Number(req.query.page) || 1);
    const roomId =
      req.query.roomId && typeof req.query?.roomId === "string"
        ? req.query?.roomId?.trim()
        : undefined;

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const skip = (page - 1) * limit;

    const queryFilter: Record<string, unknown> = {};

    if (roomId) {
      queryFilter.roomId = roomId;
    }

    if (search) {
      queryFilter.$or = [{ userEmail: { $regex: search, $options: "i" } }];
    }

    const [bookings, total] = await Promise.all([
      bookingModel
        .find(queryFilter)
        .skip(skip)
        .limit(limit)
        .populate("roomId", "name")
        .sort({ createdAt: -1 }),
      bookingModel.countDocuments(queryFilter),
    ]);
    const data = {
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
    return SuccessData(res, data, 200, "All Bookings Get Successfully");
  } catch (error) {
    return ErrorData(res, error, 500);
  }
};

const parseDurationToMinutes = (duration: string): number => {
  if (duration.includes(":")) {
    const [hours = 0, minutes = 0] = duration.split(":").map(Number);
    return hours * 60 + minutes;
  }
  return Number(duration);
};

const getTime = (time: Date): string => {
  return time.toISOString().split("T")[1]?.slice(0, 5) ?? "";
};

export const GetAvailableSlots = async (req: Request, res: Response) => {
  try {
    const roomId =
      typeof req.query.roomId === "string" ? req.query.roomId.trim() : "";
    const date =
      typeof req.query.date === "string" ? req.query.date.trim() : "";
    const duration =
      typeof req.query.duration === "string" ? req.query.duration.trim() : "";

    if (!roomId || !mongoose.isValidObjectId(roomId)) {
      return ErrorData(res, new Error("Valid roomId is required"), 400);
    }
    if (!date || !duration) {
      return ErrorData(
        res,
        new Error(
          "Date (YYYY-MM-DD) and duration (HH:MM or minutes) are required",
        ),
        400,
      );
    }

    const durationMinutes = parseDurationToMinutes(duration);
    if (isNaN(durationMinutes) || durationMinutes <= 0) {
      return ErrorData(res, new Error("Invalid duration format"), 400);
    }

    const room = await roomModel.findById(roomId);
    if (!room) {
      return ErrorData(res, new Error("Room Data Not Found"), 404);
    }

    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd = new Date(`${date}T23:59:59.999Z`);

    if (isNaN(dayStart.getTime())) {
      return ErrorData(
        res,
        new Error("Invalid date format. Use YYYY-MM-DD"),
        400,
      );
    }

    const existingBookings = await bookingModel.find({
      roomId,
      startTime: { $lt: dayEnd },
      endTime: { $gt: dayStart },
    });

    const availableSlots: {
      startTime: string;
      endTime: string;
      startISO: string;
      endISO: string;
    }[] = [];
    const durationMs = durationMinutes * 60 * 1000;
    const stepMs = 30 * 60 * 1000;

    for (
      let current = dayStart.getTime();
      current + durationMs <= dayEnd.getTime();
      current += stepMs
    ) {
      const slotStart = new Date(current);
      const slotEnd = new Date(current + durationMs);

      const isOverlapping = existingBookings.some(
        (booking) => booking.startTime < slotEnd && booking.endTime > slotStart,
      );

      if (!isOverlapping) {
        availableSlots.push({
          startTime: getTime(slotStart),
          endTime: getTime(slotEnd),
          startISO: slotStart.toISOString(),
          endISO: slotEnd.toISOString(),
        });
      }
    }

    return SuccessData(
      res,
      availableSlots,
      200,
      "Available slots fetched successfully",
    );
  } catch (error: unknown) {
    return ErrorData(res, error, 500);
  }
};

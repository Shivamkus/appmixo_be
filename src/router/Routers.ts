import express from "express";
import { GetAllRooms } from "../controller/Rooms.Controller.js";
import {
  CreateBooking,
  GetAllBookings,
  GetAvailableSlots,
} from "../controller/Booking.Controller.js";
const router = express.Router();
router.get("/rooms", GetAllRooms);
router.post("/book-room", CreateBooking);
router.get("/bookings", GetAllBookings);
router.get("/available-slots", GetAvailableSlots);

export default router;

import mongoose from "mongoose";

interface BookingSchema<TypeID, TypeDate> {
  roomId: TypeID;
  userEmail: string;
  startTime: TypeDate;
  endTime: TypeDate;
}

export type Booking = BookingSchema<mongoose.Types.ObjectId, Date>;

export type CreateBookingInput = BookingSchema<string, string>;

const bookingSchema = new mongoose.Schema<Booking>(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tblroom",
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: Date,
      required: [true, "Start time is required"],
    },
    endTime: {
      type: Date,
      required: [true, "End time is required"],
    },
  },
  { timestamps: true },
);


export const bookingModel = mongoose.model<Booking>(
  "tblbooking",
  bookingSchema,
);
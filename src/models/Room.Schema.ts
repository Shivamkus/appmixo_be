import mongoose from "mongoose";

const RoomEnum = ["Blue Room", "Red Room", "Yellow Room"];
export interface RoomType {
  name: (typeof RoomEnum)[number];
  description: string;
}

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "room name is required"],
      trim: true,
      enum: {
        values: [...RoomEnum],
        message: "Invalid room name",
      },
      unique: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true },
);

export const roomModel = mongoose.model("tblroom", roomSchema);

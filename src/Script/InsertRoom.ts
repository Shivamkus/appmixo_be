import { roomModel, type RoomType } from "../models/Room.Schema.js";

const roomData: RoomType[] = [
  {
    name: "Blue Room",
    description: "Blue Room for Confrence.",
  },
  {
    name: "Red Room",
    description: "Red Room for discussions.",
  },
  {
    name: "Yellow Room",
    description: "yellow Room  For Meetings.",
  },
];

export const insertRooms = async () => {
  try {
    await roomModel.init();

    for (const room of roomData) {
      await roomModel.findOneAndUpdate(
        { name: room.name },
        { $set: room },
        {
          upsert: true,
          new: true,
          runValidators: true,
        },
      );
    }

    console.log("Rooms added Successfully");
  } catch (error) {
    console.error("Error on Adding Rooms", error);
    throw error;
  }
};

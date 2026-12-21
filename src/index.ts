import express from "express";
import dotenv from "dotenv";
import { ConnectDB } from "./config/db.js";
import { insertRooms } from "./Script/InsertRoom.js";
import router from "./router/Routers.js";
import cors from "cors";
const app = express();
dotenv.config();
const PORT = process.env.PORT || 5500;

app.use(express.json());
ConnectDB();

const allowedOrigin = (
  process.env.FRONTEND_URL || "http://localhost:5173"
).replace(/\/$/, "");

app.use(
  cors({
    origin: allowedOrigin,
    methods: ["POST", "GET", "DELETE", "PATCH", "PUT"],
    credentials: true,
  }),
);

app.get('/health', (req, res) => {
  return res.status(200).json({message: 'server is healthy', date: new Date().toISOString()})
})

app.use("/api/v1", router);
// await insertRooms();

app.listen(PORT, (err) => {
  if (err) {
    console.log(`Error on running Server`);
  } else {
    console.log(`Server is Running on Port :${PORT}`);
  }
});

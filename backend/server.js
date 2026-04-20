const express = require("express");
const cors = require("cors");
const axios = require("axios");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

// In-memory storage
let dataStore = [];

// GET all points
app.get("/data", (req, res) => {
  res.json(dataStore);
});

// POST LoRa data → AI → store → send to frontend
app.post("/lora", async (req, res) => {
  try {
    const response = await axios.post("http://127.0.0.1:8000/process", req.body);
    const processed = response.data;

    dataStore.push(processed);

    io.emit("newData", processed);

    res.json(processed);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ error: "AI service error" });
  }
});

server.listen(5000, () => {
  console.log("Backend running on 5000");
});
const express = require("express");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());

let latestSensorData = {
  device_id: "none",
  temperature: 0,
  humidity: 0,
  light: 0,
  received_at: null
};

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/api/sensor", (req, res) => {
  const { device_id, temperature, humidity, light } = req.body;

  latestSensorData = {
    device_id,
    temperature,
    humidity,
    light,
    received_at: new Date().toISOString()
  };

  console.log("Sensor data received:", latestSensorData);

  res.status(200).json({
    success: true,
    data: latestSensorData
  });
});

app.get("/api/sensor", (req, res) => {
  res.json(latestSensorData);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

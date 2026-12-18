const express = require("express");

const app = express();
const PORT = process.env.PORT || 10000;

const LESHAN_URL = "https://leshan.eclipseprojects.io";
const ENDPOINT = "anjay-esp32-client";

app.use(express.json());
app.use(express.static(__dirname));

let latestSensorData = {
  device_id: ENDPOINT,
  temperature: null,
  humidity: null,
  light: null,
  received_at: null,
  source: "Leshan LwM2M"
};

async function readResource(objectId) {
  const url =
    `${LESHAN_URL}/api/clients/` +
    `${encodeURIComponent(ENDPOINT)}/` +
    `${objectId}/0/5700`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${objectId}: HTTP ${response.status}`);
  }

  const body = await response.json();

  const value =
    body.value ??
    body.content?.value ??
    body.data?.value;

  if (value === undefined) {
    throw new Error(`No value returned for object ${objectId}`);
  }

  return Number(value);
}

async function updateFromLeshan() {
  try {
    const [light, temperature, humidity] = await Promise.all([
      readResource(3301),
      readResource(3303),
      readResource(3304)
    ]);

    latestSensorData = {
      device_id: ENDPOINT,
      temperature,
      humidity,
      light,
      received_at: new Date().toISOString(),
      source: "Leshan LwM2M"
    };

    console.log("Updated from Leshan:", latestSensorData);
  } catch (error) {
    console.error("Leshan read failed:", error.message);
  }
}

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.get("/api/sensor", (req, res) => {
  res.json(latestSensorData);
});

app.get("/health", (req, res) => {
  res.json({
    service: "lwm2m-render-dashboard",
    status: "running"
  });
});

updateFromLeshan();
setInterval(updateFromLeshan, 5000);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Dashboard running on port ${PORT}`);
});

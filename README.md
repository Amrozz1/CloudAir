# CloudAir — Cloud-Connected Air Quality Monitor

An ESP32 environmental monitor that measures air quality, temperature and humidity, stores the readings on Huawei Cloud, and shows AQI trends on a web dashboard. A sudden rise in CO₂ triggers an automatic fire alert.

Built for the Huawei Northern Africa ICT Competition (2025), around the UN Sustainable Development Goals (clean air, sustainable cities).

## How it works

```
ESP32 + MQ gas sensors + temperature/humidity sensor
        │  HTTPS
        ▼
Huawei FunctionGraph (functiongraph-handler) ──► Huawei OBS bucket
                                                   readings/<device>/latest.json
                                                   readings/<device>/<date>.csv
        ▲
Node.js bridge API (bridge/server.js) ◄── Web dashboard (web/)
```

## Repository layout

| Path | Contents |
|---|---|
| `SDG_monitor/esp/esp32_mq_all.ino` | ESP32 firmware: reads sensors, sends readings |
| `SDG_monitor/functiongraph-handler/` | Serverless function that writes readings to OBS |
| `SDG_monitor/bridge/` | Express API the dashboard reads from |
| `SDG_monitor/web/` | Dashboard (login, live values, AQI charts) |

## Run locally

```bash
cd SDG_monitor/bridge
npm install
export OBS_ENDPOINT=... OBS_AK=... OBS_SK=... OBS_BUCKET=...
node server.js
```

Then open `SDG_monitor/web/index.html`. Flash the firmware with the Arduino IDE after setting your Wi-Fi details.

> **Note:** the dashboard login is a placeholder (hard-coded demo credentials) until it is connected to a real user store.

## Tech stack

ESP32 · Arduino C++ · Huawei Cloud OBS · FunctionGraph · Node.js · Express · HTML/CSS/JS

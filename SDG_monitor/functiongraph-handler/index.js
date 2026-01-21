// Node.js handler for Huawei FunctionGraph (triggered by IoTDA rule engine)
// - Calibrates MQ sensors (MQ2, MQ3, MQ135)
// - Writes JSON and daily CSV to OBS
// - Produces a 'latest.json' per device
// Deploy to FunctionGraph and grant FunctionGraph IAM/role permissions to write to OBS.

const ObsClient = require('esdk-obs-nodejs'); // ensure this package is included
const { URL } = require('url');

//  CONFIG - REPLACE THESE 
const OBS_CONFIG = {
  access_key: process.env.OBS_AK || 'OBS_AK',
  secret_key: process.env.OBS_SK || 'OBS_SK',
  server: process.env.OBS_ENDPOINT || 'https://OBS_ENDPOINT', // https://obs.cn-north-4.myhuaweicloud.com
  region: process.env.OBS_REGION || 'cn-north-4'
};
const BUCKET = process.env.OBS_BUCKET || 'your-bucket-name';


// small epsilon
const EPS = 1e-9;

// initialize OBS client
const obsClient = new ObsClient({
  access_key: OBS_CONFIG.access_key,
  secret_access_key: OBS_CONFIG.secret_key,
  server: OBS_CONFIG.server, // ensure https:// prefix included
});

// ---------------- Calibration helpers ----------------
// Notes: ADC range expected: 0..4095 from ESP32 (12-bit). Vref = 3.3V.
// Convert ADC -> voltage -> sensor-specific ppm using placeholder calibration functions.
// Replace coefficients with values from lab calibration curves.

function adcToVoltage(adc, vref = 3.3, adcMax = 4095) {
  return (adc / adcMax) * vref;
}

// Example: MQ sensor calibration approximations
// These are *placeholders* and should be calibrated using known gas concentrations.

// MQ2: good for LPG/propane/CO/alcohol
function mq2_to_ppm(adc) {
  const v = adcToVoltage(adc);
  // placeholder linear-ish mapping, tune these coefficients:
  // assume sensor gives 0-3.3V roughly mapping to 0-1000 ppm
  const ppm = (v / 3.3) * 1000; // basic scale
  return Math.max(0, ppm);
}

// MQ3: alcohol sensor (breath alcohol), approximate mapping
function mq3_to_ppm(adc) {
  const v = adcToVoltage(adc);
  // basic mapping to 0-500 ppm range (tune as needed)
  const ppm = (v / 3.3) * 500;
  return Math.max(0, ppm);
}

// MQ135: air quality sensor (ammonia, NOx, benzene, CO2 proxy). Use both in/out.
// MQ135 has nonlinear chart but we approximate with a curve. This is a rough guess.
function mq135_to_ppm(adc) {
  const v = adcToVoltage(adc);
  // approximate with a power-law mapping (tune exponent & scale)
  // Map voltage 0..3.3 -> 0..500 (rough)
  const ppm = Math.pow((v / 3.3), 0.9) * 500;
  return Math.max(0, ppm);
}

// Temperature/humidity are passed through (DHT11).
// ---------------- End calibration helpers ----------------

// Weighted condition and thresholds (tune to real thresholds):
const THRESHOLDS = {
  mq2_ppm: 300,     // placeholder (ppm) threshold for MQ2
  mq3_ppm: 200,     // placeholder for MQ3
  mq135_ppm: 150,   // placeholder for MQ135 (dangerous levels)
  temperature_c: 45, // high temp threshold
  humidity_pct: 85   // humidity high threshold
};

// Weights for net weighted sum (MQ135 highest weight)
const WEIGHTS = {
  mq2: 0.15,
  mq3: 0.15,
  mq135_in: 0.5,
  mq135_out: 0.2
};

// decide condition: normal or abnormal
function computeCondition(values) {
  // if any sensor exceeds threshold -> abnormal
  if (values.mq2_ppm > THRESHOLDS.mq2_ppm) return 'abnormal';
  if (values.mq3_ppm > THRESHOLDS.mq3_ppm) return 'abnormal';
  if (values.mq135_in_ppm > THRESHOLDS.mq135_ppm) return 'abnormal';
  if (values.temperature_c > THRESHOLDS.temperature_c) return 'abnormal';
  if (values.humidity_pct > THRESHOLDS.humidity_pct) return 'abnormal';

  // else evaluate weighted net score
  const weighted = (WEIGHTS.mq2 * values.mq2_ppm) +
                   (WEIGHTS.mq3 * values.mq3_ppm) +
                   (WEIGHTS.mq135_in * values.mq135_in_ppm) +
                   (WEIGHTS.mq135_out * values.mq135_out_ppm);

  // choose a dynamic cutoff: if weighted > 100 => abnormal (tune)
  return weighted > 100 ? 'abnormal' : 'normal';
}

// compute efficiency: refined formula
// Efficiency = max(0, 1 - (out / (in + baseline))) where baseline prevents division by zero.
// For more robustness, we also consider absolute difference and clamp to [0,1].
function computeEfficiency(mq135_in_ppm, mq135_out_ppm) {
  const baseline = 1.0; // avoid division by zero and account for background
  const ratio = mq135_out_ppm / (mq135_in_ppm + baseline);
  let eff = 1 - ratio;
  if (!isFinite(eff)) eff = 0;
  if (eff < 0) eff = 0;
  if (eff > 1) eff = 1;
  return eff; // value in 0..1
}

// ---------- OBS helper utilities ----------
async function putObject(key, body, contentType = 'application/json') {
  const params = {
    Bucket: BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType
  };
  return obsClient.putObject(params);
}

async function getObject(key) {
  try {
    const res = await obsClient.getObject({
      Bucket: BUCKET,
      Key: key
    });
    // res.body is Buffer or Stream; sdk returns body as Buffer
    if (res && res.Body) {
      return res.Body.toString('utf8');
    } else {
      return null;
    }
  } catch (err) {
    // object may not exist
    if (err && err.Code === 'NoSuchKey') return null;
    return null;
  }
}

// ---------- main handler ----------
exports.handler = async (event, context) => {
  try {
    // event body: IoTDA will forward a JSON payload. The exact shape depends on your rule engine mapping.
    // Commonly, event contains {deviceId, payload, ts} or the actual payload. Adapt as needed.
    let payload;
    if (event && event.body) {
      // If FunctionGraph receives an HTTP-like event
      payload = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } else {
      payload = event;
    }

    // Try to detect common shapes: if payload.msg or payload.params etc, unpack
    if (payload.msg) payload = payload.msg;
    if (payload.params) payload = payload.params;

    // Expect fields: deviceId (or device_id), mq2 (adc), mq3 (adc), mq135_in (adc), mq135_out (adc), temperature, humidity
    const deviceId = payload.deviceId || payload.device_id || payload.srcDeviceId || payload.device || 'unknown-device';
    const ts = payload.ts || payload.timestamp || (new Date()).toISOString();

    const mq2_adc = Number(payload.mq2 ?? payload.mq2_adc ?? payload.mq2_raw ?? 0);
    const mq3_adc = Number(payload.mq3 ?? payload.mq3_adc ?? payload.mq3_raw ?? 0);
    const mq135_in_adc = Number(payload.mq135_in ?? payload.mq135_in_adc ?? payload.mq135_in_raw ?? 0);
    const mq135_out_adc = Number(payload.mq135_out ?? payload.mq135_out_adc ?? payload.mq135_out_raw ?? 0);

    const temp_c = payload.temperature !== undefined ? Number(payload.temperature) : (payload.temp_c ? Number(payload.temp_c) : null);
    const humidity_pct = payload.humidity !== undefined ? Number(payload.humidity) : (payload.hum ? Number(payload.hum) : null);

    // Convert ADC -> ppm
    const mq2_ppm = mq2_to_ppm(mq2_adc);
    const mq3_ppm = mq3_to_ppm(mq3_adc);
    const mq135_in_ppm = mq135_to_ppm(mq135_in_adc);
    const mq135_out_ppm = mq135_to_ppm(mq135_out_adc);

    const efficiency = computeEfficiency(mq135_in_ppm, mq135_out_ppm);
    const condition = computeCondition({
      mq2_ppm, mq3_ppm, mq135_in_ppm, mq135_out_ppm, temperature_c: temp_c || 0, humidity_pct: humidity_pct || 0
    });

    // Weighted net sum (normalized value for UI)
    const netWeighted = (WEIGHTS.mq2 * mq2_ppm) + (WEIGHTS.mq3 * mq3_ppm) +
                       (WEIGHTS.mq135_in * mq135_in_ppm) + (WEIGHTS.mq135_out * mq135_out_ppm);

    // Build structured reading
    const reading = {
      deviceId,
      ts: new Date(ts).toISOString(),
      raw: {
        mq2_adc, mq3_adc, mq135_in_adc, mq135_out_adc
      },
      calibrated: {
        mq2_ppm: Number(mq2_ppm.toFixed(3)),
        mq3_ppm: Number(mq3_ppm.toFixed(3)),
        mq135_in_ppm: Number(mq135_in_ppm.toFixed(3)),
        mq135_out_ppm: Number(mq135_out_ppm.toFixed(3)),
        temperature_c: temp_c !== null ? Number(temp_c) : null,
        humidity_pct: humidity_pct !== null ? Number(humidity_pct) : null
      },
      metrics: {
        efficiency: Number((efficiency * 100).toFixed(2)), // percent
        netWeighted: Number(netWeighted.toFixed(3))
      },
      condition
    };

    // Prepare keys
    const date = new Date(reading.ts).toISOString().slice(0, 10); // YYYY-MM-DD
    const basePath = `readings/${deviceId}/`;
    const latestKey = `${basePath}latest.json`;
    const dailyCsvKey = `${basePath}${date}.csv`;

    // 1) write latest.json
    await putObject(latestKey, JSON.stringify(reading, null, 2), 'application/json');

    // 2) append to daily CSV
    // CSV header: timestamp, mq2_ppm, mq3_ppm, mq135_in_ppm, mq135_out_ppm, temp_c, humidity, efficiency_pct, condition
    const csvLine = `${reading.ts},${reading.calibrated.mq2_ppm},${reading.calibrated.mq3_ppm},${reading.calibrated.mq135_in_ppm},${reading.calibrated.mq135_out_ppm},${reading.calibrated.temperature_c ?? ''},${reading.calibrated.humidity_pct ?? ''},${reading.metrics.efficiency},${reading.condition}\n`;

    // Try to GET existing CSV and append; if not exists, create with header
    let existingCsv = null;
    try {
      existingCsv = await getObject(dailyCsvKey);
    } catch (err) {
      existingCsv = null;
    }
    let newCsv;
    if (existingCsv) {
      newCsv = existingCsv + csvLine;
    } else {
      const header = 'timestamp,mq2_ppm,mq3_ppm,mq135_in_ppm,mq135_out_ppm,temperature_c,humidity_pct,efficiency_percent,condition\n';
      newCsv = header + csvLine;
    }
    await putObject(dailyCsvKey, newCsv, 'text/csv');

    // Optionally, you can also write a per-message JSON object under
    // readings/{deviceId}/messages/{ts}.json for full event history (not implemented to save space).

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true, reading })
    };
  } catch (err) {
    console.error('Handler error', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: err.message || String(err) })
    };
  }
};

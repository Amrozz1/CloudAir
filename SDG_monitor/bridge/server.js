// cloud-api/server.js
const express = require('express');
const ObsClient = require('esdk-obs-nodejs');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// CONFIG (replace with env vars)
const OBS_ENDPOINT = process.env.OBS_ENDPOINT || 'https://YOUR_OBS_ENDPOINT';
const OBS_AK = process.env.OBS_AK || 'YOUR_OBS_AK';
const OBS_SK = process.env.OBS_SK || 'YOUR_OBS_SK';
const OBS_BUCKET = process.env.OBS_BUCKET || 'your-bucket-name';

// initialize OBS client
const obsClient = new ObsClient({
  access_key: OBS_AK,
  secret_access_key: OBS_SK,
  server: OBS_ENDPOINT
});

function readObject(bucket, key) {
  return obsClient.getObject({ Bucket: bucket, Key: key })
    .then(res => {
      if (res && res.Body) return res.Body.toString('utf8');
      return null;
    })
    .catch(err => {
      // not found
      return null;
    });
}

app.get('/api/readings/latest', async (req, res) => {
  try {
    const deviceId = req.query.deviceId;
    if (!deviceId) return res.status(400).json({ error: 'deviceId required' });

    const key = `readings/${deviceId}/latest.json`;
    const body = await readObject(OBS_BUCKET, key);
    if (!body) return res.status(404).json({ error: 'latest reading not found' });

    const json = JSON.parse(body);
    return res.json(json);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error', detail: String(err) });
  }
});

app.get('/api/readings/history', async (req, res) => {
  try {
    const deviceId = req.query.deviceId;
    const limit = Number(req.query.limit) || 50;
    if (!deviceId) return res.status(400).json({ error: 'deviceId required' });

    // read today's CSV
    const date = new Date().toISOString().slice(0, 10);
    const key = `readings/${deviceId}/${date}.csv`;
    const csv = await readObject(OBS_BUCKET, key);
    if (!csv) return res.status(404).json({ error: 'no CSV today' });

    const lines = csv.split('\n').filter(l => l.trim() !== '');
    // drop header if present
    let start = 0;
    const header = lines[0];
    if (header && header.toLowerCase().includes('timestamp')) start = 1;
    const dataLines = lines.slice(start);
    const lastLines = dataLines.slice(Math.max(0, dataLines.length - limit));
    // parse CSV lines to objects
    const result = lastLines.map(line => {
      const cols = line.split(',');
      return {
        ts: cols[0],
        mq2_ppm: Number(cols[1]),
        mq3_ppm: Number(cols[2]),
        mq135_in_ppm: Number(cols[3]),
        mq135_out_ppm: Number(cols[4]),
        temperature_c: cols[5] ? Number(cols[5]) : null,
        humidity_pct: cols[6] ? Number(cols[6]) : null,
        efficiency_percent: cols[7] ? Number(cols[7]) : null,
        condition: cols[8] || 'unknown'
      };
    });

    return res.json({ deviceId, count: result.length, readings: result });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error', detail: String(err) });
  }
});

// simple health
app.get('/api/health', (req,res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Cloud API listening on ${PORT}`));

import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 8080;
const rootDir = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.join(rootDir, 'dist');
const campaignDataFile = path.join(rootDir, 'campaign-data.json');

app.use(express.json());

// API endpoints for campaign tracker persistence
app.get('/api/campaign', (_request, response) => {
  if (fs.existsSync(campaignDataFile)) {
    response.sendFile(campaignDataFile);
  } else {
    response.status(404).json({ error: 'No campaign data saved yet' });
  }
});

app.post('/api/campaign', (request, response) => {
  try {
    fs.writeFileSync(campaignDataFile, JSON.stringify(request.body, null, 2), 'utf8');
    response.json({ success: true, data: request.body });
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
});

app.use(express.static(distDirectory));
app.get('*', (_request, response) => {
  response.sendFile(path.join(distDirectory, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Grace Basket server listening on port ${port}`);
});

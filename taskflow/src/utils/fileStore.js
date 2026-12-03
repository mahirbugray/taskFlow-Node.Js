const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');

function readData(resource) {
  const filePath = path.join(DATA_DIR, `${resource}.json`);
  if (!fs.existsSync(filePath)) return [];
  const icerik = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(icerik);
}

function writeData(resource, data) {
  const filePath = path.join(DATA_DIR, `${resource}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { readData, writeData };

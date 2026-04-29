const fs = require('fs');
const path = require('path');

// ⚠️ carpeta con espacio → se maneja así
const filePath = path.join(__dirname, '..', 'base de datos', 'entornos.json');

function getData() {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function newID() {
  const data = getData();

  data.contador++;
  saveData(data);

  return `ENV-${String(data.contador).padStart(4, '0')}`;
}

module.exports = { newID };
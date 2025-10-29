const fs = require('fs');
const path = require('path');
const DB_PATH = path.join(__dirname, 'data.json');
function load() {
  if (!fs.existsSync(DB_PATH)) {
    const init = { users: [], reminders: [], patients: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(init, null, 2));
    return init;
  }
  return JSON.parse(fs.readFileSync(DB_PATH));
}
function save(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
module.exports = { load, save, DB_PATH };
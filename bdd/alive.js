const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS alive (id INTEGER PRIMARY KEY, message TEXT, lien TEXT)`);

async function addOrUpdateDataInAlive(message, lien) {
    try {
        await query(`INSERT INTO alive (id, message, lien) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET message=excluded.message, lien=excluded.lien`, [message, lien]);
    } catch(e) { console.error(e); }
}

async function getDataFromAlive() {
    try {
        const rows = await query(`SELECT message, lien FROM alive WHERE id = 1`);
        return rows.length > 0 ? rows[0] : null;
    } catch(e) { return null; }
}

module.exports = { addOrUpdateDataInAlive, getDataFromAlive };

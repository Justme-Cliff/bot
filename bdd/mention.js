const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS mention (id INTEGER PRIMARY KEY, status TEXT DEFAULT 'non', url TEXT, type TEXT, message TEXT)`);

async function addOrUpdateDataInMention(url, type, message) {
    try {
        await query(`INSERT INTO mention (id, url, type, message) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET url=excluded.url, type=excluded.type, message=excluded.message`, [url, type, message]);
    } catch(e) { console.error(e); }
}

async function modifierStatusId1(nouveauStatus) {
    try { await query(`UPDATE mention SET status = ? WHERE id = 1`, [nouveauStatus]); }
    catch(e) { console.error(e); }
}

async function recupererToutesLesValeurs() {
    try { return await query(`SELECT * FROM mention`); }
    catch(e) { return []; }
}

module.exports = { addOrUpdateDataInMention, recupererToutesLesValeurs, modifierStatusId1 };

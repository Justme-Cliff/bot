const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS events (Id INTEGER PRIMARY KEY AUTOINCREMENT, jid TEXT UNIQUE, welcome TEXT DEFAULT 'non', goodbye TEXT DEFAULT 'non', antipromote TEXT DEFAULT 'non', antidemote TEXT DEFAULT 'non')`);

async function attribuerUnevaleur(jid, row, valeur) {
    try {
        const rows = await query(`SELECT jid FROM events WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE events SET ${row} = ? WHERE jid = ?`, [valeur, jid]);
        else await query(`INSERT INTO events (jid, ${row}) VALUES (?, ?)`, [jid, valeur]);
    } catch(e) { console.error(e); }
}

async function recupevents(jid, row) {
    try {
        const rows = await query(`SELECT ${row} FROM events WHERE jid = ?`, [jid]);
        return rows.length > 0 ? rows[0][row] : 'non';
    } catch(e) { return 'non'; }
}

module.exports = { attribuerUnevaleur, recupevents };

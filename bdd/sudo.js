const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS sudo (id INTEGER PRIMARY KEY AUTOINCREMENT, jid TEXT NOT NULL)`);

async function issudo(jid) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM sudo WHERE jid = ?`, [jid]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function addSudoNumber(jid) {
    try { await query(`INSERT INTO sudo (jid) VALUES (?)`, [jid]); }
    catch(e) { console.error(e); }
}

async function removeSudoNumber(jid) {
    try { await query(`DELETE FROM sudo WHERE jid = ?`, [jid]); }
    catch(e) { console.error(e); }
}

async function getAllSudoNumbers() {
    try {
        const rows = await query(`SELECT jid FROM sudo`);
        return rows.map(r => r.jid);
    } catch(e) { return []; }
}

async function isSudoTableNotEmpty() {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM sudo`);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

module.exports = { issudo, addSudoNumber, removeSudoNumber, getAllSudoNumbers, isSudoTableNotEmpty };

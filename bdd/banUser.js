const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS banUser (jid TEXT PRIMARY KEY)`);

async function addUserToBanList(jid) {
    try { await query(`INSERT OR IGNORE INTO banUser (jid) VALUES (?)`, [jid]); }
    catch(e) { console.error(e); }
}

async function isUserBanned(jid) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM banUser WHERE jid = ?`, [jid]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function removeUserFromBanList(jid) {
    try { await query(`DELETE FROM banUser WHERE jid = ?`, [jid]); }
    catch(e) { console.error(e); }
}

module.exports = { addUserToBanList, isUserBanned, removeUserFromBanList };

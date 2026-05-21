const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS warn_users (jid TEXT PRIMARY KEY, warn_count INTEGER DEFAULT 0)`);

async function ajouterUtilisateurAvecWarnCount(jid) {
    try {
        await query(`INSERT INTO warn_users (jid, warn_count) VALUES (?, 1) ON CONFLICT(jid) DO UPDATE SET warn_count = warn_count + 1`, [jid]);
    } catch(e) { console.error(e); }
}

async function getWarnCountByJID(jid) {
    try {
        const rows = await query(`SELECT warn_count FROM warn_users WHERE jid = ?`, [jid]);
        return rows.length > 0 ? rows[0].warn_count : 0;
    } catch(e) { return -1; }
}

async function resetWarnCountByJID(jid) {
    try { await query(`UPDATE warn_users SET warn_count = 0 WHERE jid = ?`, [jid]); }
    catch(e) { console.error(e); }
}

module.exports = { ajouterUtilisateurAvecWarnCount, getWarnCountByJID, resetWarnCountByJID };

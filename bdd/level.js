const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS users_rank (id INTEGER PRIMARY KEY AUTOINCREMENT, jid TEXT UNIQUE, xp INTEGER DEFAULT 0, messages INTEGER DEFAULT 0)`);

async function ajouterOuMettreAJourUserData(jid) {
    try {
        const rows = await query(`SELECT jid FROM users_rank WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE users_rank SET xp = xp + 10, messages = messages + 1 WHERE jid = ?`, [jid]);
        else await query(`INSERT INTO users_rank (jid, xp, messages) VALUES (?, 10, 1)`, [jid]);
    } catch(e) { console.error(e); }
}

async function getMessagesAndXPByJID(jid) {
    try {
        const rows = await query(`SELECT messages, xp FROM users_rank WHERE jid = ?`, [jid]);
        return rows.length > 0 ? rows[0] : { messages: 0, xp: 0 };
    } catch(e) { return { messages: 0, xp: 0 }; }
}

async function getBottom10Users() {
    try { return await query(`SELECT jid, xp, messages FROM users_rank ORDER BY xp DESC LIMIT 10`); }
    catch(e) { return []; }
}

module.exports = { ajouterOuMettreAJourUserData, getMessagesAndXPByJID, getBottom10Users };

const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS banGroup (groupeJid TEXT PRIMARY KEY)`);

async function addGroupToBanList(groupeJid) {
    try { await query(`INSERT OR IGNORE INTO banGroup (groupeJid) VALUES (?)`, [groupeJid]); }
    catch(e) { console.error(e); }
}

async function isGroupBanned(groupeJid) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM banGroup WHERE groupeJid = ?`, [groupeJid]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function removeGroupFromBanList(groupeJid) {
    try { await query(`DELETE FROM banGroup WHERE groupeJid = ?`, [groupeJid]); }
    catch(e) { console.error(e); }
}

module.exports = { addGroupToBanList, isGroupBanned, removeGroupFromBanList };

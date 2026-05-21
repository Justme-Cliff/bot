const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS onlyAdmin (groupeJid TEXT PRIMARY KEY)`);

async function addGroupToOnlyAdminList(groupeJid) {
    try { await query(`INSERT OR IGNORE INTO onlyAdmin (groupeJid) VALUES (?)`, [groupeJid]); }
    catch(e) { console.error(e); }
}

async function isGroupOnlyAdmin(groupeJid) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM onlyAdmin WHERE groupeJid = ?`, [groupeJid]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function removeGroupFromOnlyAdminList(groupeJid) {
    try { await query(`DELETE FROM onlyAdmin WHERE groupeJid = ?`, [groupeJid]); }
    catch(e) { console.error(e); }
}

module.exports = { addGroupToOnlyAdminList, isGroupOnlyAdmin, removeGroupFromOnlyAdminList };

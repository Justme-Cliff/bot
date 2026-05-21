const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS hentai (groupeJid TEXT PRIMARY KEY)`);

async function addToHentaiList(groupeJid) {
    try { await query(`INSERT OR IGNORE INTO hentai (groupeJid) VALUES (?)`, [groupeJid]); }
    catch(e) { console.error(e); }
}

async function checkFromHentaiList(groupeJid) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM hentai WHERE groupeJid = ?`, [groupeJid]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function removeFromHentaiList(groupeJid) {
    try { await query(`DELETE FROM hentai WHERE groupeJid = ?`, [groupeJid]); }
    catch(e) { console.error(e); }
}

module.exports = { addToHentaiList, checkFromHentaiList, removeFromHentaiList };

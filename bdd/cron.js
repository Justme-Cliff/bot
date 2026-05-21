const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS cron (group_id TEXT PRIMARY KEY, mute_at TEXT DEFAULT NULL, unmute_at TEXT DEFAULT NULL)`);

async function getCron() {
    try { return await query(`SELECT * FROM cron`); }
    catch(e) { return []; }
}

async function addCron(group_id, rows, value) {
    try {
        const existing = await query(`SELECT group_id FROM cron WHERE group_id = ?`, [group_id]);
        if (existing.length > 0) await query(`UPDATE cron SET ${rows} = ? WHERE group_id = ?`, [value, group_id]);
        else await query(`INSERT INTO cron (group_id, ${rows}) VALUES (?, ?)`, [group_id, value]);
    } catch(e) { console.error(e); }
}

async function getCronById(group_id) {
    try {
        const rows = await query(`SELECT * FROM cron WHERE group_id = ?`, [group_id]);
        return rows[0];
    } catch(e) { return null; }
}

async function delCron(group_id) {
    try { await query(`DELETE FROM cron WHERE group_id = ?`, [group_id]); }
    catch(e) { console.error(e); }
}

module.exports = { getCron, addCron, delCron, getCronById };

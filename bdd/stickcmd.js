const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS stickcmd (cmd TEXT PRIMARY KEY, id TEXT NOT NULL)`);

async function addstickcmd(cmd, id) {
    try { await query(`INSERT OR REPLACE INTO stickcmd (cmd, id) VALUES (?, ?)`, [cmd, id]); }
    catch(e) { console.error(e); }
}

async function inStickCmd(id) {
    try {
        const rows = await query(`SELECT COUNT(*) as cnt FROM stickcmd WHERE id = ?`, [id]);
        return rows[0].cnt > 0;
    } catch(e) { return false; }
}

async function deleteCmd(cmd) {
    try { await query(`DELETE FROM stickcmd WHERE cmd = ?`, [cmd]); }
    catch(e) { console.error(e); }
}

async function getCmdById(id) {
    try {
        const rows = await query(`SELECT cmd FROM stickcmd WHERE id = ?`, [id]);
        return rows.length > 0 ? rows[0].cmd : null;
    } catch(e) { return null; }
}

async function getAllStickCmds() {
    try { return await query(`SELECT cmd FROM stickcmd`); }
    catch(e) { return []; }
}

module.exports = { addstickcmd, deleteCmd, getCmdById, inStickCmd, getAllStickCmds };

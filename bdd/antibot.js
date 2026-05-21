const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS antibot (jid TEXT PRIMARY KEY, etat TEXT, action TEXT)`);

async function atbajouterOuMettreAJourJid(jid, etat) {
    try {
        const rows = await query(`SELECT jid FROM antibot WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE antibot SET etat = ? WHERE jid = ?`, [etat, jid]);
        else await query(`INSERT INTO antibot (jid, etat, action) VALUES (?, ?, 'supp')`, [jid, etat]);
    } catch(e) { console.error(e); }
}

async function atbmettreAJourAction(jid, action) {
    try {
        const rows = await query(`SELECT jid FROM antibot WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE antibot SET action = ? WHERE jid = ?`, [action, jid]);
        else await query(`INSERT INTO antibot (jid, etat, action) VALUES (?, 'non', ?)`, [jid, action]);
    } catch(e) { console.error(e); }
}

async function atbverifierEtatJid(jid) {
    try {
        const rows = await query(`SELECT etat FROM antibot WHERE jid = ?`, [jid]);
        return rows.length > 0 && rows[0].etat === 'oui';
    } catch(e) { return false; }
}

async function atbrecupererActionJid(jid) {
    try {
        const rows = await query(`SELECT action FROM antibot WHERE jid = ?`, [jid]);
        return rows.length > 0 ? rows[0].action : 'supp';
    } catch(e) { return 'supp'; }
}

module.exports = { atbajouterOuMettreAJourJid, atbmettreAJourAction, atbverifierEtatJid, atbrecupererActionJid };

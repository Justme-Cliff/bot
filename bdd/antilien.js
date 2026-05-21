const { query } = require('./database');
query(`CREATE TABLE IF NOT EXISTS antilien (jid TEXT PRIMARY KEY, etat TEXT, action TEXT)`);

async function ajouterOuMettreAJourJid(jid, etat) {
    try {
        const rows = await query(`SELECT jid FROM antilien WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE antilien SET etat = ? WHERE jid = ?`, [etat, jid]);
        else await query(`INSERT INTO antilien (jid, etat, action) VALUES (?, ?, 'supp')`, [jid, etat]);
    } catch(e) { console.error(e); }
}

async function mettreAJourAction(jid, action) {
    try {
        const rows = await query(`SELECT jid FROM antilien WHERE jid = ?`, [jid]);
        if (rows.length > 0) await query(`UPDATE antilien SET action = ? WHERE jid = ?`, [action, jid]);
        else await query(`INSERT INTO antilien (jid, etat, action) VALUES (?, 'non', ?)`, [jid, action]);
    } catch(e) { console.error(e); }
}

async function verifierEtatJid(jid) {
    try {
        const rows = await query(`SELECT etat FROM antilien WHERE jid = ?`, [jid]);
        return rows.length > 0 && rows[0].etat === 'oui';
    } catch(e) { return false; }
}

async function recupererActionJid(jid) {
    try {
        const rows = await query(`SELECT action FROM antilien WHERE jid = ?`, [jid]);
        return rows.length > 0 ? rows[0].action : 'supp';
    } catch(e) { return 'supp'; }
}

module.exports = { ajouterOuMettreAJourJid, mettreAJourAction, verifierEtatJid, recupererActionJid };

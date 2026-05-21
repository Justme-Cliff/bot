const { zokou } = require('../framework/zokou');
const { addOrUpdateDataInAlive, getDataFromAlive } = require('../bdd/alive');
const moment = require("moment-timezone");
const s = require(__dirname + "/../set");

zokou({ nomCom: 'alive', categorie: 'General' }, async (dest, zk, commandeOptions) => {
    const { ms, arg, repondre, superUser } = commandeOptions;
    const data = await getDataFromAlive();

    if (!arg || !arg[0] || arg.join('') === '') {
        if (data) {
            const { message, lien } = data;
            const mode = (s.MODE || '').toLowerCase() === 'oui' ? 'Public' : 'Private';
            moment.tz.setDefault('Etc/GMT');
            const time = moment().format('HH:mm:ss');
            const date = moment().format('MM/DD/YYYY');

            const alivemsg =
`╔━━━━━━━━━━━━━━━━━━━━━━╗
║  ⚡ *ANONYMOUS* ⚡  ║
╚━━━━━━━━━━━━━━━━━━━━━━╝

✅ *Bot is online and running*

👤 *Owner* › ${s.NOM_OWNER}
🌐 *Mode* › ${mode}
📅 *Date* › ${date}
🕐 *Time* › ${time}

💬 ${message}

⚡ *ANONYMOUS*`;

            if (lien && lien.match(/\.(mp4|gif)$/i)) {
                zk.sendMessage(dest, { video: { url: lien }, caption: alivemsg, gifPlayback: true }, { quoted: ms });
            } else if (lien && lien.match(/\.(jpeg|png|jpg)$/i)) {
                zk.sendMessage(dest, { image: { url: lien }, caption: alivemsg }, { quoted: ms });
            } else {
                repondre(alivemsg);
            }
        } else {
            if (!superUser) { repondre("No alive message set."); return; }
            repondre("No alive message set yet.\nFormat: .alive your message;image_or_video_link");
        }
    } else {
        if (!superUser) { repondre("Only the owner can set the alive message."); return; }
        const texte = arg.join(' ').split(';')[0];
        const tlien = arg.join(' ').split(';')[1];
        await addOrUpdateDataInAlive(texte, tlien);
        repondre('✅ Alive message updated.');
    }
});

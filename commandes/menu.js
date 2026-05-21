const fs = require('fs-extra');
const { zokou } = require(__dirname + "/../framework/zokou");
const { format } = require(__dirname + "/../framework/mesfonctions");
const os = require("os");
const moment = require("moment-timezone");
const s = require(__dirname + "/../set");

const CATEGORY_ICONS = {
    "General":      "🏠",
    "AI":           "🤖",
    "Conversion":   "🔄",
    "Download":     "📥",
    "Search":       "🔍",
    "Group":        "👥",
    "Mods":         "⚙️",
    "Games":        "🎮",
    "Fun":          "🎉",
    "Logo":         "🎨",
    "Weeb":         "🌸",
    "Hentai":       "🔞",
    "Reaction":     "😄",
    "Image Editor": "🖼️",
};

zokou({ nomCom: "menu", reaction: "📋", categorie: "General" }, async (dest, zk, commandeOptions) => {
    let { ms, repondre, prefixe, nomAuteurMessage } = commandeOptions;
    let { cm } = require(__dirname + "/../framework//zokou");

    const mode = (s.MODE || "").toLowerCase() === "oui" ? "Public" : "Private";

    moment.tz.setDefault('Etc/GMT');
    const time = moment().format('HH:mm:ss');
    const date = moment().format('MM/DD/YYYY');
    const mem = format(os.totalmem() - os.freemem());

    const coms = {};
    cm.forEach(com => {
        if (!coms[com.categorie]) coms[com.categorie] = [];
        coms[com.categorie].push(com.nomCom);
    });

    let msg = ``;
    msg += `╔━━━━━━━━━━━━━━━━━━━━━━╗\n`;
    msg += `║  ⚡ *ANONYMOUS* ⚡  ║\n`;
    msg += `╚━━━━━━━━━━━━━━━━━━━━━━╝\n\n`;

    msg += `👤 *Owner* › ${s.NOM_OWNER}\n`;
    msg += `🔑 *Prefix* › ${prefixe}\n`;
    msg += `🌐 *Mode* › ${mode}\n`;
    msg += `📦 *Commands* › ${cm.length}\n`;
    msg += `🕐 *Time* › ${time}\n`;
    msg += `📅 *Date* › ${date}\n`;
    msg += `💾 *RAM* › ${mem}\n\n`;

    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `👋 Hey *${nomAuteurMessage}*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    for (const cat in coms) {
        const icon = CATEGORY_ICONS[cat] || "▸";
        msg += `${icon} *${cat.toUpperCase()}*\n`;
        const cmds = coms[cat].map(c => `\`${prefixe}${c}\``).join('  ');
        msg += `${cmds}\n\n`;
    }

    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💡 Type ${prefixe}*command* to use it\n`;
    msg += `⚡ *Powered by ANONYMOUS*`;

    const bannerPath = __dirname + '/../media/banner.jpg';
    try {
        zk.sendMessage(dest, {
            image: { url: bannerPath },
            caption: msg,
            footer: "⚡ ANONYMOUS"
        }, { quoted: ms });
    } catch (e) {
        repondre(msg);
    }
});

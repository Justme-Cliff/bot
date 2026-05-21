const { zokou } = require("../framework/zokou");
const axios = require('axios');
let hdb = require('../bdd/hentai');

async function getDanbooruImages(tags, count = 4) {
    const urls = [];
    for (let i = 0; i < count; i++) {
        try {
            const res = await axios.get(`https://danbooru.donmai.us/posts/random.json?tags=${encodeURIComponent(tags)}`, { timeout: 8000 });
            if (res.data?.file_url) urls.push(res.data.file_url);
        } catch (e) {}
    }
    return urls;
}

function nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre) {
    if (!verifGroupe && !superUser) { repondre("This command only works in groups."); return false; }
    if (!isHentaiGroupe && !superUser) { repondre("NSFW is not enabled in this group. An admin must run .nsfw on first."); return false; }
    return true;
}

zokou({ nomCom: "hwaifu", categorie: "Hentai", reaction: "🙄" }, async (origineMessage, zk, commandeOptions) => {
    const { repondre, ms, verifGroupe, superUser } = commandeOptions;
    const isHentaiGroupe = await hdb.checkFromHentaiList(origineMessage);
    if (!nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre)) return;
    const urls = await getDanbooruImages('rating:explicit waifu');
    if (!urls.length) return repondre("❌ No results found.");
    for (const url of urls) zk.sendMessage(origineMessage, { image: { url } }, { quoted: ms });
});

zokou({ nomCom: "trap", categorie: "Hentai", reaction: "🙄" }, async (origineMessage, zk, commandeOptions) => {
    const { repondre, ms, verifGroupe, superUser } = commandeOptions;
    const isHentaiGroupe = await hdb.checkFromHentaiList(origineMessage);
    if (!nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre)) return;
    const urls = await getDanbooruImages('rating:explicit trap');
    if (!urls.length) return repondre("❌ No results found.");
    for (const url of urls) zk.sendMessage(origineMessage, { image: { url } }, { quoted: ms });
});

zokou({ nomCom: "hneko", categorie: "Hentai", reaction: "🙄" }, async (origineMessage, zk, commandeOptions) => {
    const { repondre, ms, verifGroupe, superUser } = commandeOptions;
    const isHentaiGroupe = await hdb.checkFromHentaiList(origineMessage);
    if (!nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre)) return;
    const urls = await getDanbooruImages('rating:explicit neko');
    if (!urls.length) return repondre("❌ No results found.");
    for (const url of urls) zk.sendMessage(origineMessage, { image: { url } }, { quoted: ms });
});

zokou({ nomCom: "blowjob", categorie: "Hentai", reaction: "🙄" }, async (origineMessage, zk, commandeOptions) => {
    const { repondre, ms, verifGroupe, superUser } = commandeOptions;
    const isHentaiGroupe = await hdb.checkFromHentaiList(origineMessage);
    if (!nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre)) return;
    const urls = await getDanbooruImages('rating:explicit oral');
    if (!urls.length) return repondre("❌ No results found.");
    for (const url of urls) zk.sendMessage(origineMessage, { image: { url } }, { quoted: ms });
});

zokou({ nomCom: "hentaivid", categorie: "Hentai", reaction: "🙄" }, async (origineMessage, zk, commandeOptions) => {
    const { repondre, ms, verifGroupe, superUser } = commandeOptions;
    const isHentaiGroupe = await hdb.checkFromHentaiList(origineMessage);
    if (!nsfwGuard(verifGroupe, superUser, isHentaiGroupe, repondre)) return;
    try {
        const res = await axios.get(`https://danbooru.donmai.us/posts/random.json?tags=rating:explicit+animated`, { timeout: 8000 });
        const url = res.data?.file_url;
        if (!url) return repondre("❌ No video found.");
        zk.sendMessage(origineMessage, { video: { url }, caption: res.data?.tag_string_general?.split(' ').slice(0,5).join(', ') || '' }, { quoted: ms });
    } catch (e) {
        repondre("❌ Error: " + e.message);
    }
});

const { zokou } = require("../framework/zokou");

zokou({ nomCom: "viewonce", categorie: "General", reaction: "🤲🏿" }, async (dest, zk, commandeOptions) => {
    const { ms, msgRepondu, repondre } = commandeOptions;

    if (!msgRepondu) { return repondre("Reply to a view-once message to reveal it."); }

    try {
        // WhatsApp strips the view-once wrapper in quoted messages — check all formats
        const vo = msgRepondu.viewOnceMessageV2Extension || msgRepondu.viewOnceMessageV2 || msgRepondu.viewOnceMessage;
        const inner = vo ? (vo.message || vo) : msgRepondu;

        if (inner.imageMessage) {
            const image = await zk.downloadAndSaveMediaMessage(inner.imageMessage);
            await zk.sendMessage(dest, { image: { url: image }, caption: inner.imageMessage.caption || '' }, { quoted: ms });
        } else if (inner.videoMessage) {
            const video = await zk.downloadAndSaveMediaMessage(inner.videoMessage);
            await zk.sendMessage(dest, { video: { url: video }, caption: inner.videoMessage.caption || '' }, { quoted: ms });
        } else {
            repondre("❌ Could not reveal — try replying directly to the view-once message.");
        }
    } catch (e) {
        repondre("❌ Failed: " + e.message);
    }
});

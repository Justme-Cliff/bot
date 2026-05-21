const { zokou } = require("../framework/zokou");

zokou({ nomCom: "viewonce", categorie: "General", reaction: "🤲🏿" }, async (dest, zk, commandeOptions) => {
    const { ms, msgRepondu, repondre } = commandeOptions;

    if (!msgRepondu) { return repondre("*Reply to a view-once message to reveal it.*"); }

    const vo = msgRepondu.viewOnceMessageV2Extension || msgRepondu.viewOnceMessageV2 || msgRepondu.viewOnceMessage;

    if (!vo) { return repondre("The message you replied to is not a view-once message."); }

    const inner = vo.message || vo;

    try {
        if (inner.imageMessage) {
            const image = await zk.downloadAndSaveMediaMessage(inner.imageMessage);
            await zk.sendMessage(dest, { image: { url: image }, caption: inner.imageMessage.caption || '' }, { quoted: ms });
        } else if (inner.videoMessage) {
            const video = await zk.downloadAndSaveMediaMessage(inner.videoMessage);
            await zk.sendMessage(dest, { video: { url: video }, caption: inner.videoMessage.caption || '' }, { quoted: ms });
        } else {
            repondre("Unsupported view-once format.");
        }
    } catch (e) {
        repondre("❌ Failed to reveal: " + e.message);
    }
});

const googleTTS = require('google-tts-api');
const { zokou } = require("../framework/zokou");
const axios = require('axios');
const fs = require('fs-extra');
const { exec } = require('child_process');
const path = require('path');

async function ttsToOgg(text, lang) {
    const url = googleTTS.getAudioUrl(text, { lang, slow: false, host: 'https://translate.google.com' });
    const mp3Path = `/tmp/tts_${Date.now()}.mp3`;
    const oggPath = `/tmp/tts_${Date.now()}.ogg`;

    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 10000 });
    await fs.writeFile(mp3Path, Buffer.from(res.data));

    await new Promise((resolve, reject) => {
        exec(`ffmpeg -y -i "${mp3Path}" -c:a libopus -b:a 64k "${oggPath}"`, (err) => {
            if (err) reject(err); else resolve();
        });
    });

    const buffer = await fs.readFile(oggPath);
    await fs.remove(mp3Path);
    await fs.remove(oggPath);
    return buffer;
}

zokou({ nomCom: "say", categorie: "General", reaction: "👄" }, async (dest, zk, commandeOptions) => {
    const { ms, arg, repondre } = commandeOptions;
    if (!arg[0]) { repondre("Usage: .say your text here"); return; }
    try {
        const buffer = await ttsToOgg(arg.join(' '), 'en');
        zk.sendMessage(dest, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: ms });
    } catch (e) { repondre("❌ TTS failed: " + e.message); }
});

zokou({ nomCom: "dit", categorie: "General", reaction: "👄" }, async (dest, zk, commandeOptions) => {
    const { ms, arg, repondre } = commandeOptions;
    if (!arg[0]) { repondre("Usage: .dit votre texte ici"); return; }
    try {
        const buffer = await ttsToOgg(arg.join(' '), 'fr');
        zk.sendMessage(dest, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: ms });
    } catch (e) { repondre("❌ TTS failed: " + e.message); }
});

zokou({ nomCom: "itta", categorie: "General", reaction: "👄" }, async (dest, zk, commandeOptions) => {
    const { ms, arg, repondre } = commandeOptions;
    if (!arg[0]) { repondre("Usage: .itta テキスト"); return; }
    try {
        const buffer = await ttsToOgg(arg.join(' '), 'ja');
        zk.sendMessage(dest, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: ms });
    } catch (e) { repondre("❌ TTS failed: " + e.message); }
});

zokou({ nomCom: "tts", categorie: "General", reaction: "👄" }, async (dest, zk, commandeOptions) => {
    const { ms, arg, repondre } = commandeOptions;
    if (!arg[0] || !arg[1]) { repondre("Usage: .tts [lang] [text]\nExamples: .tts es hola mundo | .tts pt olá | .tts ar مرحبا"); return; }
    try {
        const buffer = await ttsToOgg(arg.slice(1).join(' '), arg[0]);
        zk.sendMessage(dest, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: ms });
    } catch (e) { repondre("❌ TTS failed: " + e.message); }
});

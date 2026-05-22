"use strict";

if (typeof globalThis.crypto === 'undefined') { globalThis.crypto = require('crypto').webcrypto; }
const _noop = () => {};
const _sl = ['Bad MAC','Session error','Failed to decrypt','Closing session','Closing open session','SessionEntry','_chains','chainKey','registrationId','currentRatchet','ephemeralKeyPair','pubKey','privKey','lastRemoteEphemeralKey','previousCounter','rootKey','indexInfo','baseKey','baseKeyType','remoteIdentityKey','<Buffer','closed:','used:','created:','prekey bundle'];
const _ol = console.log.bind(console); const _oe = console.error.bind(console);
console.log = (...a) => { const s = String(a[0]??''); if (_sl.some(x=>s.includes(x))) return; _ol(...a); };
console.error = (...a) => { const s = String(a[0]??''); if (_sl.some(x=>s.includes(x))) return; _oe(...a); };
    var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
        if (k2 === undefined) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
        if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
          desc = { enumerable: true, get: function() { return m[k]; } };
        }
        Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
    }));
    var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
        Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
        o["default"] = v;
    });
    var __importStar = (this && this.__importStar) || function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
        __setModuleDefault(result, mod);
        return result;
    };
    var __importDefault = (this && this.__importDefault) || function (mod) {
        return (mod && mod.__esModule) ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    const baileys_1 = __importStar(require("@whiskeysockets/baileys"));
    const pino = require("pino");
    const logger = { fatal:_noop,error:_noop,warn:_noop,info:_noop,debug:_noop,trace:_noop,child:()=>logger };
    const boom_1 = require("@hapi/boom");
    const conf = require("./set");
    const axios = require("axios");
    let fs = require("fs-extra");
    let path = require("path");
    const FileType = require('file-type');
    const { Sticker, createSticker, StickerTypes } = require('wa-sticker-formatter');
    //import chalk from 'chalk'
    const { verifierEtatJid , recupererActionJid } = require("./bdd/antilien");
    const { atbverifierEtatJid , atbrecupererActionJid } = require("./bdd/antibot");
    let evt = require(__dirname + "/framework/zokou");
    const {isUserBanned , addUserToBanList , removeUserFromBanList} = require("./bdd/banUser");
    const  {addGroupToBanList,isGroupBanned,removeGroupFromBanList} = require("./bdd/banGroup");
    const {isGroupOnlyAdmin,addGroupToOnlyAdminList,removeGroupFromOnlyAdminList} = require("./bdd/onlyAdmin");
    //const { constrainedMemory } = require("process");
    //const { co } = require("translatte/languages");
    const { recupevents } = require('./bdd/welcome');
    const { getAllSudoNumbers, issudo, addSudoNumber, removeSudoNumber } = require('./bdd/sudo');
    //const //{loadCmd}=require("/framework/mesfonctions")
    let { reagir } = require(__dirname + "/framework/app");
    const prefixe = conf.PREFIXE;
    if (!fs.existsSync(__dirname + "/auth")) { fs.mkdirSync(__dirname + "/auth", { recursive: true }); }

    // Web server for QR display (Railway/cloud)
    let _qrData = null, _botConnected = false;
    const http = require('http');
    const QR_PORT = process.env.PORT || 3000;
    http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        if (_botConnected) {
            res.end(`<!DOCTYPE html><html><head><title>ANONYMOUS</title></head><body style="margin:0;background:#0a0a0a;font-family:monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px"><h1 style="color:#00ff88;font-size:3rem">⚡ ANONYMOUS</h1><p style="color:#00ff88;font-size:1.5rem">✅ Bot is connected and running</p></body></html>`);
        } else if (_qrData) {
            res.end(`<!DOCTYPE html><html><head><title>ANONYMOUS - Scan QR</title><script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script></head><body style="margin:0;background:#0a0a0a;color:#fff;font-family:monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:20px"><h1 style="font-size:2.5rem">⚡ ANONYMOUS</h1><p style="color:#aaa">Open WhatsApp → Linked Devices → Link a Device → Scan</p><div id="qr" style="background:#fff;padding:16px;border-radius:16px"></div><script>new QRCode(document.getElementById('qr'),{text:${JSON.stringify('__QR__')},width:300,height:300,colorDark:'#000',colorLight:'#fff'});</script></body></html>`.replace('__QR__', _qrData));
        } else {
            res.end(`<!DOCTYPE html><html><head><title>ANONYMOUS</title><meta http-equiv="refresh" content="3"></head><body style="margin:0;background:#0a0a0a;color:#fff;font-family:monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px"><h1 style="font-size:2.5rem">⚡ ANONYMOUS</h1><p style="color:#888">Starting up... QR loading</p></body></html>`);
        }
    }).listen(QR_PORT, () => console.log('Web server on port', QR_PORT));

    let isConnecting = false;
    let sudoCache = [], sudoCacheTime = 0;
    const groupMetaCache = {};
    setTimeout(() => {
        async function main() {
            if (isConnecting) return;
            isConnecting = true;
            const { version, isLatest } = await (0, baileys_1.fetchLatestBaileysVersion)();
            const { state, saveCreds } = await (0, baileys_1.useMultiFileAuthState)(__dirname + "/auth");
            const sockOptions = {
                version,
                logger: pino({ level: "silent" }),
                browser: ['ANONYMOUS', "safari", "1.0.0"],
                printQRInTerminal: false,
                fireInitQueries: false,
                shouldSyncHistoryMessage: () => false,
                generateHighQualityLinkPreview: true,
                markOnlineOnConnect: false,
                keepAliveIntervalMs: 30_000,
                auth: {
                    creds: state.creds,
                    keys: (0, baileys_1.makeCacheableSignalKeyStore)(state.keys, logger),
                },
                getMessage: async (key) => ({ conversation: 'Repeat Command!' })
                ///////

            };
            const zk = (0, baileys_1.default)(sockOptions);

           
            zk.ev.on("messages.upsert", async (m) => {
                const { messages } = m;
                const ms = messages[0];
              //  console.log(ms) ;
                if (!ms.message)
                    return;
                const decodeJid = (jid) => {
                    if (!jid)
                        return jid;
                    if (/:\d+@/gi.test(jid)) {
                        let decode = (0, baileys_1.jidDecode)(jid) || {};
                        return decode.user && decode.server && decode.user + '@' + decode.server || jid;
                    }
                    else
                        return jid;
                };
                var mtype = (0, baileys_1.getContentType)(ms.message);
                var texte = mtype == "conversation" ? ms.message.conversation : mtype == "imageMessage" ? ms.message.imageMessage?.caption : mtype == "videoMessage" ? ms.message.videoMessage?.caption : mtype == "extendedTextMessage" ? ms.message?.extendedTextMessage?.text : mtype == "buttonsResponseMessage" ?
                    ms?.message?.buttonsResponseMessage?.selectedButtonId : mtype == "listResponseMessage" ?
                    ms.message?.listResponseMessage?.singleSelectReply?.selectedRowId : mtype == "messageContextInfo" ?
                    (ms?.message?.buttonsResponseMessage?.selectedButtonId || ms.message?.listResponseMessage?.singleSelectReply?.selectedRowId || ms.text) : "";
                var origineMessage = ms.key.remoteJid;
                var idBot = decodeJid(zk.user.id);
                var servBot = idBot.split('@')[0];
                /* const dj='22559763447';
                 const dj2='2250143343357';
                 const luffy='22891733300'*/
                /*  var superUser=[servBot,dj,dj2,luffy].map((s)=>s.replace(/[^0-9]/g)+"@s.whatsapp.net").includes(auteurMessage);
                  var dev =[dj,dj2,luffy].map((t)=>t.replace(/[^0-9]/g)+"@s.whatsapp.net").includes(auteurMessage);*/
                const verifGroupe = origineMessage?.endsWith("@g.us");
                let infosGroupe = "";
                if (verifGroupe) { if (!groupMetaCache[origineMessage] || Date.now()-groupMetaCache[origineMessage].t>60000) { try { groupMetaCache[origineMessage]={data:await zk.groupMetadata(origineMessage),t:Date.now()}; } catch(e){} } infosGroupe=groupMetaCache[origineMessage]?.data||"";
                }
                var nomGroupe = verifGroupe ? infosGroupe.subject : "";
                var msgRepondu = ms.message.extendedTextMessage?.contextInfo?.quotedMessage;
                var auteurMsgRepondu = decodeJid(ms.message?.extendedTextMessage?.contextInfo?.participant);
                //ms.message.extendedTextMessage?.contextInfo?.mentionedJid
                // ms.message.extendedTextMessage?.contextInfo?.quotedMessage.
                var mr = ms.message?.extendedTextMessage?.contextInfo?.mentionedJid;
                var utilisateur = mr ? mr : msgRepondu ? auteurMsgRepondu : "";
                var auteurMessage = verifGroupe ? decodeJid(ms.key.participant ? ms.key.participant : ms.participant) : origineMessage;
                if (ms.key.fromMe) {
                    auteurMessage = idBot;
                }
                
                var membreGroupe = verifGroupe ? ms.key.participant : '';
                const nomAuteurMessage = ms.pushName;
                const sudo = await getAllSudoNumbers();
                const superUserNumbers = [servBot, conf.NUMERO_OWNER].map((s) => s.replace(/[^0-9]/g, '') + "@s.whatsapp.net");
                const allAllowedNumbers = superUserNumbers.concat(sudo);
                const superUser = ms.key.fromMe || allAllowedNumbers.includes(auteurMessage) || allAllowedNumbers.includes(auteurMessage.replace('@lid','@s.whatsapp.net'));

                var dev = false;
                function repondre(mes) { zk.sendMessage(origineMessage, { text: mes }, { quoted: ms }); }
                
                
                if (verifGroupe) {
                    
                }
                
                
                
                
                /**  */
                function groupeAdmin(membreGroupe) {
                    let admin = [];
                    for (m of membreGroupe) {
                        if (m.admin == null)
                            continue;
                        admin.push(m.id);
                    }
                    // else{admin= false;}
                    return admin;
                }
                
                const mbre = verifGroupe ? await infosGroupe.participants : '';
                //  const verifAdmin = verifGroupe ? await mbre.filter(v => v.admin !== null).map(v => v.id) : ''
                let admins = verifGroupe ? groupeAdmin(mbre) : '';
                const verifAdmin = verifGroupe ? admins.includes(auteurMessage) : false;
                var verifBotAdmin = verifGroupe ? admins.includes(idBot) : false;
                /** ** */
                var etat =conf.ETAT;
                if(etat==1)
                {await zk.sendPresenceUpdate("available",origineMessage);}
                else if(etat==2)
                {await zk.sendPresenceUpdate("composing",origineMessage);}
                else if(etat==3)
                {
                await zk.sendPresenceUpdate("recording",origineMessage);
                }
                else
                {}
                /** ***** */
                const arg = texte ? texte.trim().split(/ +/).slice(1) : null;
                const verifCom = texte ? texte.startsWith(prefixe) : false;
                const com = verifCom ? texte.slice(1).trim().split(/ +/).shift().toLowerCase() : false;
               
               const liens = conf.URL.split(',');
    
    function mybotpic() {
      // Générer un indice aléatoire entre 0 (inclus) et la longueur du tableau (exclus)
      const indiceAleatoire = Math.floor(Math.random() * liens.length);
      // Récupérer le lien correspondant à l'indice aléatoire
      const lienAleatoire = liens[indiceAleatoire];
      return lienAleatoire;
    }
               
                
                var commandeOptions = {
                    superUser, dev,
                    verifGroupe,
                    mbre,
                    membreGroupe,
                    verifAdmin,
                    infosGroupe,
                    nomGroupe,
                    auteurMessage,
                    nomAuteurMessage,
                    idBot,
                    verifBotAdmin,
                    prefixe,
                    arg,
                    repondre,
                    mtype,
                    groupeAdmin,
                    msgRepondu,
                    auteurMsgRepondu,
                    ms,
                    mybotpic
                
                };

                /************************ anti-delete-message */

                    if(ms.message.protocolMessage && ms.message.protocolMessage.type === 0 && (conf.ATD).toLocaleLowerCase() === 'oui' ) {

        if(ms.key.fromMe || ms.message.protocolMessage.key.fromMe) { console.log('Message supprimer me concernant') ; return }

                        console.log(`Message supprimer`)
                        let key =  ms.message.protocolMessage.key ;
                        

                       try {

                          let st = './store.json' ;

                        const data = fs.readFileSync(st, 'utf8');

                        const jsonData = JSON.parse(data);

                            let message = jsonData.messages[key.remoteJid] ;
                        
                            let msg ;

                            for (let i = 0 ; i < message.length ; i++) {

                                if (message[i].key.id === key.id) {
                                    
                                    msg = message[i] ;

                                    break 
                                }

                            } 

                            console.log(msg)

                            if(msg === 'undefined') {console.log('Message non trouver') ; return} 

                        await zk.sendMessage(idBot,{ image : { url : './media/deleted-message.jpg'},caption : `        😈Anti-delete-message😈\n Message venant de @${msg.key.participant.split('@')[0]}​` , mentions : [msg.key.participant]},)
                        .then( () => {
                            zk.sendMessage(idBot,{forward : msg},{quoted : msg}) ;
                        })
                       
                      

                       } catch (e) {
                            console.log(e)
                       }
                    }


                /** ****** gestion auto-status  */
                if (ms.key && ms.key.remoteJid === "status@broadcast" && conf.LECTURE_AUTO_STATUS === "oui") {
                    await zk.readMessages([ms.key]);
                }
                if (ms.key && ms.key.remoteJid === 'status@broadcast' && conf.TELECHARGER_AUTO_STATUS === "oui") {
                    /* await zk.readMessages([ms.key]);*/
                    if (ms.message.extendedTextMessage) {
                        var stTxt = ms.message.extendedTextMessage.text;
                        await zk.sendMessage(idBot, { text: stTxt }, { quoted: ms });
                    }
                    else if (ms.message.imageMessage) {
                        var stMsg = ms.message.imageMessage.caption;
                        var stImg = await zk.downloadAndSaveMediaMessage(ms.message.imageMessage);
                        await zk.sendMessage(idBot, { image: { url: stImg }, caption: stMsg }, { quoted: ms });
                    }
                    else if (ms.message.videoMessage) {
                        var stMsg = ms.message.videoMessage.caption;
                        var stVideo = await zk.downloadAndSaveMediaMessage(ms.message.videoMessage);
                        await zk.sendMessage(idBot, {
                            video: { url: stVideo }, caption: stMsg
                        }, { quoted: ms });
                    }
                    /** *************** */
                    // console.log("*nouveau status* ");
                }
               
                
    
                     if (ms && ms.message.stickerMessage) {
                        const { addstickcmd, deleteCmd, getCmdById, inStickCmd } = require('./bdd/stickcmd');
                        let id = ms.message.stickerMessage.url;
                    
                        if (!inStickCmd(id) || !superUser) {
                            return;
                        }
                    
                        let cmd = await getCmdById(id);
                    
                        const cd = evt.cm.find((zokou) => zokou.nomCom === (cmd));
                        if (cd) {
                            try {
                                reagir(origineMessage, zk, ms, cd.reaction);
                                cd.fonction(origineMessage, zk, commandeOptions);
                            } catch (e) {
                                console.log(e);
                            }
                        }
                    } ;

                  try {
                 
                   
                    if (ms.message[mtype].contextInfo.mentionedJid && (ms.message[mtype].contextInfo.mentionedJid.includes(idBot) ||  ms.message[mtype].contextInfo.mentionedJid.includes(conf.NUMERO_OWNER + '@s.whatsapp.net'))    /*texte.includes(idBot.split('@')[0]) || texte.includes(conf.NUMERO_OWNER)*/) {

                        if (origineMessage == "120363158701337904@g.us") {
                            return;
                        } ;

                        if(superUser) {console.log('hummm') ; return ;} 
                        
                        let mbd = require('./bdd/mention') ;

                        let alldata = await mbd.recupererToutesLesValeurs() ;

                            let data = alldata[0] ;

                        if ( data.status === 'non') { console.log('mention pas actifs') ; return ;}

                        let msg ;

                        if (data.type.toLocaleLowerCase() === 'image') {

                            msg = {
                                    image : { url : data.url},
                                    caption : data.message
                            }
                        } else if (data.type.toLocaleLowerCase() === 'video' ) {

                                msg = {
                                        video : {   url : data.url},
                                        caption : data.message
                                }

                        } else if (data.type.toLocaleLowerCase() === 'sticker') {

                            let stickerMess = new Sticker(data.url, {
                                pack: conf.NOM_OWNER,
                                type: StickerTypes.FULL,
                                categories: ["🤩", "🎉"],
                                id: "12345",
                                quality: 70,
                                background: "transparent",
                              });

                              const stickerBuffer2 = await stickerMess.toBuffer();

                              msg = {
                                    sticker : stickerBuffer2 
                              }

                        }  else if (data.type.toLocaleLowerCase() === 'audio' ) {

                                msg = {
     
                                    audio : { url : data.url } ,
                                    mimetype:'audio/mp4',
                                     }
                            
                        }

                        zk.sendMessage(origineMessage,msg,{quoted : ms})

                    }
                } catch (error) {
                    
                } 


        
            //---------------------------------------rang-count--------------------------------
        if (texte && auteurMessage.endsWith("s.whatsapp.net")) {
        const { ajouterOuMettreAJourUserData } = require("./bdd/level"); 
        try {
            await ajouterOuMettreAJourUserData(auteurMessage);
        } catch (e) {
            console.error(e);
        }
                    }

                   
    
                    
                               
     
         //anti-lien
         try {
            const yes = await verifierEtatJid(origineMessage)
            if ((texte.includes('https://') || texte.includes('http://') ) && verifGroupe &&  yes  ) {
    
             console.log("lien detecté")
                var verifZokAdmin = verifGroupe ? admins.includes(idBot) : false;
                
                 if(superUser || verifAdmin || !verifZokAdmin  ) { console.log('je fais rien'); return};
                            
                                        const key = {
                                            remoteJid: origineMessage,
                                            fromMe: false,
                                            id: ms.key.id,
                                            participant: auteurMessage
                                        };
                                        var txt = "lien détecté, \n";
                                       // txt += `message supprimé \n @${auteurMessage.split("@")[0]} rétiré du groupe.`;
                                        const gifLink = "https://raw.githubusercontent.com/djalega8000/Zokou-MD/main/media/remover.gif";
                                        var sticker = new Sticker(gifLink, {
                                            pack: 'Zoou-Md',
                                            author: conf.NOM_OWNER,
                                            type: StickerTypes.FULL,
                                            categories: ['🤩', '🎉'],
                                            id: '12345',
                                            quality: 50,
                                            background: '#000000'
                                        });
                                        await sticker.toFile("st1.webp");
                                        // var txt = `@${auteurMsgRepondu.split("@")[0]} a été rétiré du groupe..\n`
                                        var action = await recupererActionJid(origineMessage);
    
                                          if (action === 'retirer') {
    
                                            txt += `message supprimé \n @${auteurMessage.split("@")[0]} rétiré du groupe.`;
    
                                        await zk.sendMessage(origineMessage, { sticker: fs.readFileSync("st1.webp") }, { quoted: ms });
                                        (0, baileys_1.delay)(800);
                                        await zk.sendMessage(origineMessage, { text: txt, mentions: [auteurMessage] }, { quoted: ms });
                                        try {
                                            await zk.groupParticipantsUpdate(origineMessage, [auteurMessage], "remove");
                                        }
                                        catch (e) {
                                            console.log("antiien ") + e;
                                        }
                                        await zk.sendMessage(origineMessage, { delete: key });
                                        await fs.unlink("st1.webp"); } 
                                            
                                           else if (action === 'supp') {
                                            txt += `message supprimé \n @${auteurMessage.split("@")[0]} veillez eviter d'envoyer des lien.`;
                                           // await zk.sendMessage(origineMessage, { sticker: fs.readFileSync("st1.webp") }, { quoted: ms });
                                           await zk.sendMessage(origineMessage, { text: txt, mentions: [auteurMessage] }, { quoted: ms });
                                           await zk.sendMessage(origineMessage, { delete: key });
                                           await fs.unlink("st1.webp");
    
                                        } else if(action === 'warn') {
                                            const {getWarnCountByJID ,ajouterUtilisateurAvecWarnCount} = require('./bdd/warn') ;
    
                                let warn = await getWarnCountByJID(auteurMessage) ; 
                                let warnlimit = conf.WARN_COUNT
                             if ( warn >= warnlimit) { 
                              var kikmsg = `Lien detecté ; vous avez atteint le nombre maximal d'avertissement par consequant vous serrez retiré du groupe`;
                                
                                 await zk.sendMessage(origineMessage, { text: kikmsg , mentions: [auteurMessage] }, { quoted: ms }) ;
    
    
                                 await zk.groupParticipantsUpdate(origineMessage, [auteurMessage], "remove");
                                 await zk.sendMessage(origineMessage, { delete: key });
    
    
                                } else {
                                    var rest = warnlimit - warn ;
                                  var  msg = `Lien detecté , vous avez un avertissement en plus dans votre casier ;\n passez encore ${rest} avertissement(s) et vous serrez viré du groupe`;
    
                                  await ajouterUtilisateurAvecWarnCount(auteurMessage)
    
                                  await zk.sendMessage(origineMessage, { text: msg , mentions: [auteurMessage] }, { quoted: ms }) ;
                                  await zk.sendMessage(origineMessage, { delete: key });
    
                                }
                                        }
                                    }
                                    
                                }
                            
                        
                    
                
            
        
        catch (e) {
            console.log("bdd err " + e);
        }
        
        
    
    
        /** *************************anti-bot******************************************** */
        try {
            const botMsg = ms.key?.id?.startsWith('BAES') && ms.key?.id?.length === 16;
            const baileysMsg = ms.key?.id?.startsWith('BAE5') && ms.key?.id?.length === 16;
            if (botMsg || baileysMsg) {

                if (mtype === 'reactionMessage') { console.log('Je ne reagis pas au reactions') ; return}

                const antibotactiver = await atbverifierEtatJid(origineMessage);

                if(!antibotactiver) {return};
    
                if( verifAdmin || auteurMessage === idBot  ) { console.log('je fais rien'); return};
                            
                const key = {
                    remoteJid: origineMessage,
                    fromMe: false,
                    id: ms.key.id,
                    participant: auteurMessage
                };
                var txt = "bot détecté, \n";
               // txt += `message supprimé \n @${auteurMessage.split("@")[0]} rétiré du groupe.`;
                const gifLink = "https://raw.githubusercontent.com/djalega8000/Zokou-MD/main/media/remover.gif";
                var sticker = new Sticker(gifLink, {
                    pack: 'Zoou-Md',
                    author: conf.NOM_OWNER,
                    type: StickerTypes.FULL,
                    categories: ['🤩', '🎉'],
                    id: '12345',
                    quality: 50,
                    background: '#000000'
                });
                await sticker.toFile("st1.webp");
                // var txt = `@${auteurMsgRepondu.split("@")[0]} a été rétiré du groupe..\n`
                var action = await atbrecupererActionJid(origineMessage);
    
                  if (action === 'retirer') {
                try {
                    txt += `message supprimé \n @${auteurMessage.split("@")[0]} rétiré du groupe.`;
    
                await zk.sendMessage(origineMessage, { sticker: fs.readFileSync("st1.webp") }, { quoted: ms });
                (0, baileys_1.delay)(800);
                await zk.sendMessage(origineMessage, { text: txt, mentions: [auteurMessage] }, { quoted: ms });
                
                 await zk.groupParticipantsUpdate(origineMessage, [auteurMessage], "remove");
               
                await zk.sendMessage(origineMessage, { delete: key });
                await fs.unlink("st1.webp"); 
                }
                catch (e) {
                    console.log("antibot " + e) ;
                } }
                    
                   else if (action === 'supp') {
                    txt += `message supprimé \n @${auteurMessage.split("@")[0]} veillez eviter d'utiliser des bots.`;
                  //  await zk.sendMessage(origineMessage, { sticker: fs.readFileSync("st1.webp") }, { quoted: ms });
                   await zk.sendMessage(origineMessage, { text: txt, mentions: [auteurMessage] }, { quoted: ms });
                   await zk.sendMessage(origineMessage, { delete: key });
                   await fs.unlink("st1.webp");
    
                } else if(action === 'warn') {
                    const {getWarnCountByJID ,ajouterUtilisateurAvecWarnCount} = require('./bdd/warn') ;
    
        let warn = await getWarnCountByJID(auteurMessage) ; 
        let warnlimit = conf.WARN_COUNT
     if ( warn >= warnlimit) { 
      var kikmsg = `bot detecté ; vous avez atteint le nombre maximal d'avertissement par consequant vous serrez retiré du groupe`;
        
         await zk.sendMessage(origineMessage, { text: kikmsg , mentions: [auteurMessage] }, { quoted: ms }) ;
    
    
         await zk.groupParticipantsUpdate(origineMessage, [auteurMessage], "remove");
         await zk.sendMessage(origineMessage, { delete: key });
    
    
        } else {
            var rest = warnlimit - warn ;
          var  msg = `bot detecté , vous avez un avertissement en plus dans votre casier ;\n passez encore ${rest} avertissement(s) et vous serrez viré du groupe`;
    
          await ajouterUtilisateurAvecWarnCount(auteurMessage)
    
          await zk.sendMessage(origineMessage, { text: msg , mentions: [auteurMessage] }, { quoted: ms }) ;
          await zk.sendMessage(origineMessage, { delete: key });
    
        }
                    }
            }
        }
        catch (er) {
            console.log('.... ' + er);
        }        
                 
             
                /////////////////////////
                
                //execution des commandes
                if (verifCom) {
                    console.log(`[CMD] com=${com} superUser=${superUser} verifAdmin=${verifAdmin} verifGroupe=${!!verifGroupe} auteur=${auteurMessage} servBot=${servBot} owner=${conf.NUMERO_OWNER} mode=${conf.MODE} fromMe=${ms.key.fromMe}`);
                    //await await zk.readMessages(ms.key);
                    const cd = evt.cm.find((zokou) => zokou.nomCom === (com));
                    if (cd) {

                        if (conf.MODE != 'oui' && !superUser && !verifAdmin) {
                            console.log('[CMD] blocked: private mode');
                            return;
                        }

                        if (!dev && origineMessage == "120363158701337904@g.us") {
                            return;
                        }
                        
        
                          
                        /******************* PM_PERMT***************/
            
                        if (!superUser && origineMessage === auteurMessage && conf.PM_PERMIT === "oui" ) {
                          /*  repondre("Vous avez pas acces aux commandes en privé") ;*/ return }
                        ///////////////////////////////
            
                        
                         
                        /*****************************banGroup  */
                        if (verifCom && !superUser) {
            
                             let req = await isGroupBanned(origineMessage);
                                
                                    if (req) { return }
                        }
            
                          /***************************  ONLY-ADMIN  */
            
                        if(!verifAdmin && verifGroupe) {
                             let req = await isGroupOnlyAdmin(origineMessage);
                                
                                    if (req) {  return }}
            
                          /**********************banuser */
                     
                        
                            if(!superUser) {
                                let req = await isUserBanned(auteurMessage);
                                
                                if (req) {repondre("Vous n'avez plus acces au commandes du bots"); return}
                            } ;



                        try {
                            reagir(origineMessage, zk, ms, cd.reaction);
                            await cd.fonction(origineMessage, zk, commandeOptions);
                        }
                        catch (e) {
                            console.log("😡😡 " + e);
                            zk.sendMessage(origineMessage, { text: "❌ " + e.message }, { quoted: ms });
                        }
                    
                    }} ;
                //fin exécution commandes
                  
                 
                });
            //fin événement message
    
    /******** evenement groupe update ****************/
    
    
    zk.ev.on('group-participants.update', async (group) => {

            const decodeJid = (jid) => {
                if (!jid)
                    return jid;
                if (/:\d+@/gi.test(jid)) {
                    let decode = (0, baileys_1.jidDecode)(jid) || {};
                    return decode.user && decode.server && decode.user + '@' + decode.server || jid;
                }
                else
                    return jid;
            };
    
       console.log(group)
    
        let ppgroup;
        try {
            ppgroup = await zk.profilePictureUrl(group.id, 'image');
        } catch {
            ppgroup = 'https://telegra.ph/file/4cc2712eee93c105f6739.jpg';
        }
    
        try {
            const metadata = await zk.groupMetadata(group.id);
    
            if (group.action == 'add' && (await recupevents(group.id, "welcome") == 'oui')) {
                let msg = `╔════◇◇◇═════╗
    ║ Souhaitons la bienvenue au(x) nouveau(x) membre(s)
    ║ *Nouveau(x) Membre(s) :*
    `;
    
                let membres = group.participants;
                for (let membre of membres) {
                    msg += `║ @${membre.split("@")[0]}\n`;
                }
    
                msg += `║
    ╚════◇◇◇═════╝
    ◇ *Description*   ◇
    
    ${metadata.desc}`;
    
                zk.sendMessage(group.id, { image: { url: ppgroup }, caption: msg, mentions: membres });
            } else if (group.action == 'remove' && (await recupevents(group.id, "goodbye") == 'oui')) {
                let msg = `Un ou des membres vient(nent) de quitter le groupe;\n`;
    
                let membres = group.participants;
                for (let membre of membres) {
                    msg += `@${membre.split("@")[0]}\n`;
                }
    
                zk.sendMessage(group.id, { text: msg, mentions: membres });

            }   else if (group.action == 'promote' && (await recupevents(group.id, "antipromote") == 'oui') ) {
                //  console.log(zk.user.id)
              if (group.author == metadata.owner || group.author  == conf.NUMERO_OWNER + '@s.whatsapp.net' || group.author == decodeJid(zk.user.id)  || group.author == group.participants[0]) { console.log('Cas de superUser je fais rien') ;return ;} ;


             await   zk.groupParticipantsUpdate(group.id ,[group.author,group.participants[0]],"demote") ;

             zk.sendMessage(
                  group.id,
                  {
                    text : `@${(group.author).split("@")[0]} a enfreinst la règle de l'antipromote par consequent lui et @${(group.participants[0]).split("@")[0]} ont été demis des droits d'aministration`,
                    mentions : [group.author,group.participants[0]]
                  }
             )

            } else if (group.action == 'demote' && (await recupevents(group.id, "antidemote") == 'oui') ) {

                if (group.author == metadata.owner || group.author ==  conf.NUMERO_OWNER + '@s.whatsapp.net' || group.author == decodeJid(zk.user.id) || group.author == group.participants[0]) { console.log('Cas de superUser je fais rien') ;return ;} ;


               await  zk.groupParticipantsUpdate(group.id ,[group.author],"demote") ;
               await zk.groupParticipantsUpdate(group.id , [group.participants[0]] , "promote")

               zk.sendMessage(
                    group.id,
                    {
                      text : `@${(group.author).split("@")[0]} a enfreint la règle de l'antidemote car il a denommer @${(group.participants[0]).split("@")[0]} par consequent , il est demit des droits d'aministration` ,
                      mentions : [group.author,group.participants[0]]
                    }
               )

         } 

        } catch (e) {
            console.error(e);
        }
    });



            /*****************************Cron setup */

        
      async  function activateCrons() {
        const cron = require('node-cron');
        const { getCron } = require('./bdd/cron');

          let crons = await getCron();
          console.log(crons);
          if (crons.length > 0) {
        
            for (let i = 0; i < crons.length; i++) {
        
              if (crons[i].mute_at != null) {
                let set = crons[i].mute_at.split(':');

                console.log(`etablissement d'un automute pour ${crons[i].group_id} a ${set[0]} H ${set[1]}`)

                cron.schedule(`${set[1]} ${set[0]} * * *`, async () => {
                  await zk.groupSettingUpdate(crons[i].group_id, 'announcement');
                  zk.sendMessage(crons[i].group_id, { image : { url : './media/chrono.webp'} , caption: "Coucou c'est l'heure de fermer le groupe ; sayonnara " });

                }, {
                    timezone: "Africa/Abidjan"
                  });
              }
        
              if (crons[i].unmute_at != null) {
                let set = crons[i].unmute_at.split(':');

                console.log(`etablissement d'un autounmute pour ${set[0]} H ${set[1]} `)
        
                cron.schedule(`${set[1]} ${set[0]} * * *`, async () => {

                  await zk.groupSettingUpdate(crons[i].group_id, 'not_announcement');

                  zk.sendMessage(crons[i].group_id, { image : { url : './media/chrono.webp'} , caption: "Ohayo gosaimasu ; C'est l'heure d'ouvrir le groupe " });

                 
                },{
                    timezone: "Africa/Abidjan"
                  });
              }
        
            }
          } else {
            console.log('Les crons n\'ont pas été activés');
          }

          return
        }
        
        // /
       
               
            //événement contact
            zk.ev.on("contacts.upsert", async (contacts) => {
                const insertContact = (newContact) => {
                    for (const contact of newContact) {
                        if (store.contacts[contact.id]) {
                            Object.assign(store.contacts[contact.id], contact);
                        }
                        else {
                            store.contacts[contact.id] = contact;
                        }
                    }
                    return;
                };
                insertContact(contacts);
            });
            //fin événement contact 
            //événement connexion
            // Auto-restart if no QR in 90s (WhatsApp rate limit recovery)
            let _qrTimeout = setTimeout(() => {
                if (!_botConnected && !_qrData) {
                    console.log('No QR in 90s — restarting connection...');
                    isConnecting = false;
                    try { zk.end(); } catch(e) {}
                    setTimeout(() => main(), 5000);
                }
            }, 90000);

            zk.ev.on("connection.update", async (con) => {
                const { lastDisconnect, connection, qr, receivedPendingNotifications } = con;
                if (qr) { _qrData = qr; _botConnected = false; clearTimeout(_qrTimeout); console.log('📱 QR ready — open Railway URL'); }
                if (connection === "connecting") {}
                else if (connection === 'open') {

    

                    isConnecting = false; _botConnected = true; _qrData = null;
                    console.log('✅ Connected successfully!');
                    console.log("--");
                    await (0, baileys_1.delay)(200);
                    console.log("------");
                    await (0, baileys_1.delay)(300);
                    console.log("------------------/-----");
                    
                    //chargement des commandes 
                    console.log("chargement des commandes ...\n");
                    fs.readdirSync(__dirname + "/commandes").forEach((fichier) => {
                        if (path.extname(fichier).toLowerCase() == (".js")) {
                            try {
                                require(__dirname + "/commandes/" + fichier);
                                console.log(fichier + " installé ✔️");
                            }
                            catch (e) {
                                console.log(`${fichier} n'a pas pu être chargé pour les raisons suivantes : ${e}`);
                            } /* require(__dirname + "/commandes/" + fichier);
                             console.log(fichier + " installé ✔️")*/
                            (0, baileys_1.delay)(300);
                        }
                    });
                    (0, baileys_1.delay)(700);

                    var md;
                    if ((conf.MODE).toLowerCase() === "oui") {
                        md = "public";
                    }
                    else if ((conf.MODE).toLowerCase() === "non") {
                        md = "privé";
                    }
                    else {
                        md = "indéfini";
                    }
                    

                    await activateCrons();
                   
                 if((conf.DP).toLowerCase() === 'oui') {
                    let cmsg = `⚡ *ANONYMOUS* is online\n🔑 Prefix: ${prefixe} | 📦 Commands: ${evt.cm.length} | 🌐 Mode: ${md}`;
                   
                    try { await zk.sendMessage(zk.user.id, { text: cmsg }); } catch(e) {}
                 }
                }
                else if (connection == "close") {
                    let raisonDeconnexion = new boom_1.Boom(lastDisconnect?.error)?.output.statusCode;
                    const clearAuth = () => { try { fs.readdirSync(__dirname+'/auth').forEach(f => fs.removeSync(__dirname+'/auth/'+f)); } catch(e) {} };
                    if (raisonDeconnexion === baileys_1.DisconnectReason.badSession) { clearAuth(); setTimeout(() => { isConnecting = false; main(); }, 3000); }
                    else if (raisonDeconnexion === baileys_1.DisconnectReason.connectionClosed) { setTimeout(() => { isConnecting = false; main(); }, 5000); }
                    else if (raisonDeconnexion === baileys_1.DisconnectReason.connectionLost) { setTimeout(() => { isConnecting = false; main(); }, 5000); }
                    else if (raisonDeconnexion === baileys_1.DisconnectReason?.connectionReplaced) { console.log('⚠️ Session replaced — stopping.'); }
                    else if (raisonDeconnexion === baileys_1.DisconnectReason.loggedOut) { clearAuth(); setTimeout(() => { isConnecting = false; main(); }, 20000); }
                    else if (raisonDeconnexion === baileys_1.DisconnectReason.restartRequired) { setTimeout(() => { isConnecting = false; main(); }, 3000); }
                    else {

                        console.log('redemarrage sur le coup de l\'erreur  ',raisonDeconnexion) ;         
                        //repondre("* Redémarrage du bot en cour ...*");

                                    const {exec}=require("child_process") ;

                                    exec("pm2 restart all");            
                    }
                    // sleep(50000)
                    
                    main(); //console.log(session)
                }
            });
            //fin événement connexion
            //événement authentification 
            zk.ev.on("creds.update", saveCreds);
            //fin événement authentification 
            //
            /** ************* */
            //fonctions utiles
            zk.downloadAndSaveMediaMessage = async (message, filename = '', attachExtension = true) => {
                let quoted = message.msg ? message.msg : message;
                let mime = (message.msg || message).mimetype || '';
                let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
                const stream = await (0, baileys_1.downloadContentFromMessage)(quoted, messageType);
                let buffer = Buffer.from([]);
                for await (const chunk of stream) {
                    buffer = Buffer.concat([buffer, chunk]);
                }
                let type = await FileType.fromBuffer(buffer);
                let trueFileName = './' + filename + '.' + type.ext;
                // save to file
                await fs.writeFileSync(trueFileName, buffer);
                return trueFileName;
            };
    
    
    
              /**
     * @typedef {Object} awaitMessageOptions
     * @property {Number} [timeout] - The time in milliseconds to wait for a message
     * @property {String} sender - The sender to wait for
     * @property {String} chatJid - The chat to wait for
     * @property {(message: Baileys.proto.IWebMessageInfo) => Boolean} [filter] - The filter to use
    */
    /**
     * 
     * @param {awaitMessageOptions} options 
     * @returns {Promise<Baileys.proto.IWebMessageInfo>}
     */
    zk.awaitForMessage = async (options = {}) =>{
        return new Promise((resolve, reject) => {
            if (typeof options !== 'object') reject(new Error('Options must be an object'));
            if (typeof options.sender !== 'string') reject(new Error('Sender must be a string'));
            if (typeof options.chatJid !== 'string') reject(new Error('ChatJid must be a string'));
            if (options.timeout && typeof options.timeout !== 'number') reject(new Error('Timeout must be a number'));
            if (options.filter && typeof options.filter !== 'function') reject(new Error('Filter must be a function'));
    
            const timeout = options?.timeout || undefined;
            const filter = options?.filter || (() => true);
            let interval = undefined
    
            /**
             * 
             * @param {{messages: Baileys.proto.IWebMessageInfo[], type: Baileys.MessageUpsertType}} data 
             */
            let listener = (data) => {
                let { type, messages } = data;
                if (type == "notify") {
                    for (let message of messages) {
                        const fromMe = message.key.fromMe;
                        const chatId = message.key.remoteJid;
                        const isGroup = chatId.endsWith('@g.us');
                        const isStatus = chatId == 'status@broadcast';
    
                        const sender = fromMe ? zk.user.id.replace(/:.*@/g, '@') : (isGroup || isStatus) ? message.key.participant.replace(/:.*@/g, '@') : chatId;
                        if (sender == options.sender && chatId == options.chatJid && filter(message)) {
                            zk.ev.off('messages.upsert', listener);
                            clearTimeout(interval);
                            resolve(message);
                        }
                    }
                }
            }
            zk.ev.on('messages.upsert', listener);
            if (timeout) {
                interval = setTimeout(() => {
                    zk.ev.off('messages.upsert', listener);
                    reject(new Error('Timeout'));
                }, timeout);
            }
        });
    } 

   
            // fin fonctions utiles
            /** ************* */
            return zk;
        }
        let fichier = require.resolve(__filename);
        fs.watchFile(fichier, () => {
            fs.unwatchFile(fichier);
            console.log(`mise à jour ${__filename}`);
            delete require.cache[fichier];
            require(fichier);
        });
        main();
    }, 5000);
      





   

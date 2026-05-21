const {zokou} =require("../framework/zokou")







zokou({nomCom:"restart",categorie: "Mods",reaction:"👨🏿‍💼"},async(dest,z,com)=>{


  
const{repondre,ms,dev,superUser}=com;

  if(!superUser)
  {
    return repondre("This command is reserved for the bot owner");
  }

  const {exec}=require("child_process") ;

    repondre("* Restarting bot...*");

  exec("pm2 restart all");
  

  



})
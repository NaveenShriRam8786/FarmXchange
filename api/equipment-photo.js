import { storage } from "hatchable";
import crypto from "node:crypto";
import { getFxUser } from "lib/fx-auth.js";

export const access = "public";
export const methods = ["POST"];

const allowed=new Set(["image/jpeg","image/png","image/webp"]);
function validImage(bytes,type) {
  if(type==="image/jpeg") return bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  if(type==="image/png") return bytes.length>8&&bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47;
  if(type==="image/webp") return bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
  return false;
}
export default async function(req,res) {
  const user=await getFxUser(req);
  if(!user||!(user.phone_verified||user.email)||user.role!=="Owner") return res.status(403).json({error:"A verified equipment owner account is required."});
  const file=(req.files||[]).find(x=>x.field==="file");
  if(!file) return res.status(400).json({error:"Choose one equipment photo."});
  if(file.buffer.length>5*1024*1024) return res.status(413).json({error:"Photo must be 5 MB or smaller."});
  if(!allowed.has(file.contentType)||!validImage(file.buffer,file.contentType)) return res.status(415).json({error:"Upload a valid JPEG, PNG or WebP photo."});
  const ext=file.contentType==="image/jpeg"?"jpg":file.contentType==="image/png"?"png":"webp";
  const key="equipment/"+user.id+"/"+crypto.randomUUID()+"."+ext;
  const url=await storage.put(key,file.buffer,file.contentType);
  return res.json({key,url,content_type:file.contentType,bytes:file.buffer.length});
}
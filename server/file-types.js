const { Buffer }=require('node:buffer');
function fileType(buf,mime) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
  const ascii=(offset,length)=>buf.toString('ascii',offset,offset+length);
  const starts=hex=>buf.subarray(0,hex.length/2).toString('hex')===hex;
  switch(mime) {
    case 'image/png': return starts('89504e470d0a1a0a');
    case 'image/jpeg': case 'image/jpg': return starts('ffd8ff');
    case 'image/webp': return ascii(0,4)==='RIFF' && ascii(8,4)==='WEBP';
    case 'image/gif': return ['GIF87a','GIF89a'].includes(ascii(0,6));
    case 'application/pdf': return ascii(0,5)==='%PDF-';
    case 'application/msword': return starts('d0cf11e0a1b11ae1');
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return starts('504b0304') && buf.includes(Buffer.from('[Content_Types].xml')) && buf.includes(Buffer.from('word/document.xml'));
    case 'audio/webm': case 'video/webm': case 'video/x-matroska': return starts('1a45dfa3');
    case 'audio/ogg': case 'video/ogg': case 'audio/opus': return ascii(0,4)==='OggS';
    case 'audio/wav': case 'audio/x-wav': return ascii(0,4)==='RIFF' && ascii(8,4)==='WAVE';
    case 'audio/mpeg': case 'audio/mp3': return ascii(0,3)==='ID3'||(buf[0]===0xff&&(buf[1]&0xe0)===0xe0);
    case 'audio/aac': return buf[0]===0xff&&(buf[1]&0xf6)===0xf0;
    case 'audio/flac': case 'audio/x-flac': return ascii(0,4)==='fLaC';
    case 'audio/mp4': case 'audio/x-m4a': case 'video/mp4': case 'video/quicktime': case 'video/3gpp':
      return ascii(4,4)==='ftyp';
    default:return false;
  }
}
function imageData(value) {
  if (typeof value!=='string' || value.length>7*1024*1024) return false;
  const image=/^data:(image\/(?:jpeg|png|webp));base64,([a-z0-9+/]+={0,2})$/i.exec(value);
  return !!image && fileType(Buffer.from(image[2],'base64'),image[1].toLowerCase());
}
module.exports={fileType,imageData};

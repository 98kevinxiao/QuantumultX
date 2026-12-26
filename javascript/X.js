// 推特视频最高画质（萱萱）只留最高码率视频流，保留音频
(function(){
  const body=$response.body||"";
  if(!body.includes("#EXT-X-STREAM-INF")){ $done({}); return; }
  const lines=body.split(/\r?\n/);
  let best=null,bestBw=-1; const out=[]; let skipNext=false;
  // first pass find best video stream
  for(let i=0;i<lines.length;i++){
    const l=lines[i];
    if(l.startsWith("#EXT-X-STREAM-INF")){
      const bw=parseInt((l.match(/BANDWIDTH=(\d+)/)||[])[1]||"0",10);
      const isAudio=/CODECS="[^"]*mp4a/.test(l)&&!/avc1|hvc1|vp9/.test(l);
      if(!isAudio&&bw>bestBw){bestBw=bw;best=i;}
    }
  }
  for(let i=0;i<lines.length;i++){
    const l=lines[i];
    if(l.startsWith("#EXT-X-STREAM-INF")){
      const isAudio=/CODECS="[^"]*mp4a/.test(l)&&!/avc1|hvc1|vp9/.test(l);
      if(isAudio||i===best){out.push(l);}
      else skipNext=true;
      continue;
    }
    if(skipNext){skipNext=false;continue;}
    out.push(l);
  }
  $done({body:out.join("\n")});
})();

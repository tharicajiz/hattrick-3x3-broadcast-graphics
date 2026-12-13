import dgram from 'node:dgram';
const PORT=Number(process.env.ULTRASCORE_UDP_PORT||2800);
const API=(process.env.HATTRICK_API_URL||'http://127.0.0.1:3000').replace(/\/$/,'');
const socket=dgram.createSocket({type:'udp4',reuseAddr:true});
let queue=Promise.resolve();
function decode(d,r){
 if(d.length<27||d[0]!==0xff||d[1]!==0xfe||d[2]!==1||d[3]!==1||d[d.length-2]!==0xfd||d[d.length-1]!==0xfc||(d[5]|d[6]<<8)!==18)return null;
 const p=d[7],s=d[8],running=(s&1)===1, matchClosed=d[9]===255&&d[10]===255&&d[11]===255,shotClosed=d[12]===255&&d[13]===255;
 const matchTicks=matchClosed?null:d[9]*600+d[10]*10+d[11],shotTicks=shotClosed?null:d[12]*10+d[13],now=Date.now();
 return {period:p===1?'1ST':p===2?'BREAK':p===3?'2ND':`PERIOD ${p}`,status:running?'LIVE':undefined,matchClockMs:matchTicks===null?undefined:matchTicks*100,shotClockMs:shotTicks===null?undefined:shotTicks*100,clockRunning:!matchClosed&&running&&(s&0x10)!==0,shotClockRunning:!shotClosed&&running&&(s&0x10)!==0,clockUpdatedAt:now,shotClockUpdatedAt:now,home:{score:d[17],fouls:d[19],timeouts:d[21]},away:{score:d[18],fouls:d[20],timeouts:d[22]},possession:d[23]===1?'home':d[24]===1?'away':null,udpLastPacketAt:now,udpSource:`${r.address}:${r.port}`};
}
socket.on('error',e=>{console.error('[Ultra Score UDP]',e.message);socket.close();});
socket.on('message',(d,r)=>{const payload=decode(d,r);if(!payload)return;queue=queue.then(async()=>{const response=await fetch(`${API}/api/match`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(2500)});if(!response.ok)throw new Error(`API HTTP ${response.status}`);}).catch(e=>console.error('[Ultra Score UDP] forwarding failed:',e.message));});
socket.on('listening',()=>console.log(`[Ultra Score UDP] listening on 0.0.0.0:${PORT}; forwarding to ${API}/api/match`));
socket.bind(PORT,'0.0.0.0');

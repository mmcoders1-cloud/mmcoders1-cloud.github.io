// موسیقی و افکت‌ها کاملا با کد ساخته می‌شوند؛ بدون مشکل کپی‌رایت
import fs from 'fs';
const SR=44100,DUR=32,n=SR*DUR,M=new Float32Array(n),F=new Float32Array(n);let sd=7;const rnd=()=>((sd=(sd*16807)%2147483647)/1073741823.5)-1;
const add=(B,t,d,f)=>{const o=Math.floor(t*SR);for(let i=0;i<d*SR&&o+i<n;i++)B[o+i]+=f(i/SR)};
const hz=m=>440*2**((m-69)/12),S=Math.sin,E=Math.exp,TP=2*Math.PI;
const kick=t=>add(M,t,.3,x=>.55*S(TP*(48*x+9*(1-E(-x*28))/2.8))*E(-x*13));
const hat=(t,v)=>{let q=0;add(M,t,.06,x=>{const r=rnd(),o=r-q;q=r;return o*v*E(-x*75)})};
const clap=t=>{let q=0;add(M,t,.18,x=>{q+=.45*(rnd()-q);return q*.38*E(-x*24)})};
const pluck=(B,t,m,v,k=7)=>add(B,t,.9,x=>{const w=TP*hz(m)*x;return v*(S(w)+.35*S(4*w)*E(-x*18)+.15*S(2*w))*E(-x*k)*Math.min(1,x*400)});
const bass=(t,m)=>add(M,t,.24,x=>{const w=TP*hz(m)*x;return .24*(S(w)+.3*S(2*w)+.12*S(3*w))*Math.min(1,x*200)*Math.min(1,(.24-x)*30)});
const mi=[[57,60,64],[53,57,60]],ma=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]];
for(let b=0;b<15;b++){const T=b*2,ch=b<4?mi[b%2]:b==14?ma[0]:ma[(b-4)%4],quiet=b==1||b==7;
 for(let k=0;k<4;k++){const t=T+k*.5;if(b==1&&k>0)continue;if(!quiet){kick(t);if(k%2)clap(t)}hat(t+.25,.14);hat(t,.07);bass(t,ch[0]-24);bass(t+.25,ch[0]-(k%2?12:24))}
 if(b!=1)[0,1,2,1,2,0,1,2].forEach((a,i)=>pluck(M,T+i*.25,ch[a]+12+(i==4?12:0),.13));}
[60,64,67,72,76].forEach((m,i)=>pluck(M,30+i*.06,m,.17,2.2));kick(30);
const noise=(t,d,f,lp)=>{let q=0;add(F,t,d,x=>{q+=lp(x)*(rnd()-q);return q*f(x)})};
const whoosh=t=>noise(t,.5,x=>.55*S(Math.PI*x/.5)**2,x=>.05+.3*S(Math.PI*x/.5));
const pop=(t,f=500,v=.3)=>add(F,t,.12,x=>v*S(TP*(f*x+f*4*x*x))*E(-x*30));
const thud=t=>{add(F,t,.35,x=>.7*S(TP*(70*x+3*(1-E(-x*40))))*E(-x*12));noise(t,.12,x=>.5*E(-x*40),()=>.3)};
const bell=(t,m,v=.2)=>add(F,t,.7,x=>v*(S(TP*hz(m)*x)+.4*S(TP*hz(m)*2.76*x)*E(-x*9))*E(-x*7));
[4,8,14,20,26].forEach(t=>whoosh(t-.05));
add(F,0,2.4,x=>.07*(((x*(62+x*14))%1)*2-1)*Math.min(1,x*4)*Math.min(1,(2.4-x)*8));
bell(.95,88);bell(1.1,93);bell(1.65,88);bell(1.8,93);
add(F,2.1,.4,x=>.13*S(TP*(1150*x-300*x*x)+3*S(TP*70*x))*Math.min(1,x*30));
noise(2.5,1.1,x=>1.5*E(-x*5.5),x=>.55*E(-x*4)+.04);thud(2.5);[84,91,79,96].forEach((m,i)=>bell(2.56+i*.09,m,.09));
noise(4.45,.9,x=>.16*(x*26%1<.5?1:.2),()=>.6);[5,5.45,5.9].forEach(t=>pop(t,700));thud(6.5);
noise(8.7,.3,x=>.9*E(-x*13),()=>.22);pop(8.75,260,.45);for(let i=0;i<11;i++)if(9.55+i*.42<14)pop(9.55+i*.42,380+i%3*70,.13);
bell(10.3,84);bell(10.8,88);
noise(15.9,.45,x=>.2*x/.45,()=>.5);pop(16.4,1500,.35);pop(16.46,900,.35);bell(17.5,81);bell(17.95,84);bell(18.4,88);
for(let i=0;i<10;i++)noise(20.7+i*.175,.09,x=>.42*E(-x*38),()=>.5);thud(22.6);add(F,22.65,.5,x=>.12*Math.sign(S(TP*(x<.22?196:147)*x))*E(-x*5));
[79,84,88,91].forEach((m,i)=>bell(24.35+i*.09,m,.17));
pop(26.45,300,.4);[27.5,28.5,29.5].forEach(t=>{for(let i=0;i<8;i++)bell(t+i*.05,i%2?88:84,.07)});
let pk=0;const O=new Float32Array(n);for(let i=0;i<n;i++){O[i]=Math.tanh((M[i]*.75+F[i]*.85)*1.15)*Math.min(1,(n-i)/SR/1);pk=Math.max(pk,Math.abs(O[i]))}
const b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++)b.writeInt16LE(Math.round(O[i]/pk*.9*32767),44+i*2);fs.writeFileSync(process.argv[2],b);

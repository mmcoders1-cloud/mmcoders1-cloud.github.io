const W=1080,H=1920,g=document.getElementById('c').getContext('2d');
const Y='#FFC531',N='#1B1F4B',R='#FF5A4E',C='#FFF6E3',T='#12A594',D='#0C8577';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), p=(t,s,d)=>cl((t-s)/d);
const out=x=>1-Math.pow(1-x,3), io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const lerp=(a,b,x)=>a+(b-a)*x;
function at(x,y,f,s=1,r=0,sy=s){if(!s||!sy)return;g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);f();g.restore()}
function rr(x,y,w,h,r,f){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill()}
function ci(x,y,r,f){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()}
function ln(pts,w,c){g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()}
function pa(d,f){g.fillStyle=f;g.fill(new Path2D(d))}
function tx(s,x,y,z,c,o={}){g.save();g.direction=o.ltr?'ltr':'rtl';g.textAlign=o.al||'center';g.textBaseline='middle';g.font=`${o.w||900} ${z}px Vazirmatn`;
 const m=g.measureText(s).width,mx=o.max||920;if(m>mx)g.font=`${o.w||900} ${z*mx/m}px Vazirmatn`;g.fillStyle=c;g.fillText(s,x,y);g.restore()}
// تیتر: ورود کلمه به کلمه
function head(s,y,z,c,t,s0,s1=99){g.save();g.font=`900 ${z}px Vazirmatn`;g.direction='rtl';const ws=s.split(' ');let sp=z*.27,w=ws.map(a=>g.measureText(a).width),tot=w.reduce((a,b)=>a+b,0)+sp*(ws.length-1);
 const k=Math.min(1,920/tot);let x=W/2+tot*k/2;ws.forEach((a,i)=>{const e=p(t,s0+i*.11,.38),q=1-p(t,s1,.2);const cx=x-w[i]*k/2;x-=(w[i]+sp)*k;
 if(e>0&&q>0){g.globalAlpha=Math.min(1,e*3)*q;at(cx,y+(1-out(e))*70-(1-q)*50,()=>tx(a,0,0,z*k,c,{max:2000}),lerp(.7,1,back(e)),(1-out(e))*.08)}});g.restore()}
function chip(s,x,y,w,bg,fg,e,ic){if(e<=0)return;at(x,y,()=>{rr(-w/2,-58,w,116,58,bg);ci(w/2-58,0,38,fg);ln([[w/2-76,0],[w/2-62,15],[w/2-40,-14]],10,bg);tx(s,-34,2,50,fg,{max:w-170,w:700})},back(e))}
function wheel(x,a){at(x,-50,()=>{ci(0,0,54,'#0f1130');ci(0,0,29,'#dfe3f2');for(let i=0;i<5;i++)at(0,0,()=>rr(-4,-27,8,27,3,'#8d94b8'),1,i*1.2566);ci(0,0,8,'#0f1130')},1,a)}
function car(x,y,s,c,o={}){at(x,y,()=>{g.save();g.globalAlpha*=.18;g.beginPath();g.ellipse(0,4,275,16,0,0,7);g.fillStyle='#000';g.fill();g.restore();
 at(0,o.bob||0,()=>{const d=o.dent||0;
 pa(`M-262-62 Q-268-140-205-152 L-160-160 Q-120-262-50-266 L45-266 Q92-262 150-160 L${228-d*50}-${146+d*22} Q${268-d*50}-${135+d*8} ${268-d*38}-75 L${262-d*25}-52 Q258-44 240-44 L-245-44 Q-262-44-262-62Z`,c);
 g.save();g.globalAlpha=.13;pa(`M-262-88 L${266-d*36}-88 L${262-d*25}-52 Q258-44 240-44 L-245-44 Q-262-44-262-62Z`,'#000');g.restore();
 pa('M-133-162 Q-100-238-48-240 L-14-240 L-14-162Z','#CFEFF5');pa('M6-240 L42-240 Q75-236 118-162 L6-162Z','#CFEFF5');
 if(o.drv){g.save();g.beginPath();g.rect(6,-240,112,78);g.clip();ci(42,-196,25,'#F2B38A');pa('M14-198 Q14-230 44-228 Q70-226 68-204 Q46-214 34-192Z','#3a2430');rr(8,-174,70,40,16,R);g.restore()}
 g.save();g.globalAlpha=.5;pa('M-90-162 L-50-240 L-32-240 L-72-162Z','#fff');g.restore();
 rr(-40,-140,46,9,5,'rgba(0,0,0,.28)');rr(-264,-128,24,34,8,'#fff');rr(-264,-128,14,34,6,'#C92B36');if(d<.5)rr(236,-126,28,30,10,'#FFF3B0');
 if(d){ln([[190,-150],[172,-128],[196,-112],[178,-92]],6,'rgba(0,0,0,.45)')}});
 wheel(-152,o.a||0);wheel(150,o.a||0)},o.flip?-s:s,o.rot||0,s)}
function road(y,c,off,dash='#fff'){g.fillStyle=c;g.fillRect(-60,y,W+120,H-y+60);for(let i=-1;i<8;i++)rr(((i*220-off)%1760+1760)%1760-240,y+120,120,14,7,dash)}
function city(y,off,c,sc=1){const hs=[330,220,410,270,180,360,250,300];for(let i=0;i<8;i++){const x=((i*200-off)%1600+1600)%1600-220;rr(x,y-hs[i]*sc,168,hs[i]*sc+4,[14,14,0,0],c);for(let a=0;a<2;a++)for(let b=0;b<Math.floor(hs[i]*sc/90);b++)rr(x+32+a*64,y-hs[i]*sc+34+b*78,38,42,6,'rgba(255,255,255,.32)')}}
function star(r,n,k,c){g.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*k:r*(1+.13*Math.sin(i*5)),a=i*Math.PI/n;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill()}
function rays(x,y,c,t,n=14){at(x,y,()=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i*2*Math.PI/n;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*2200,Math.sin(a)*2200);g.lineTo(Math.cos(a+Math.PI/n)*2200,Math.sin(a+Math.PI/n)*2200);g.fill()}},1,t*.07)}
const bg=c=>{g.fillStyle=c;g.fillRect(-80,-80,W+160,H+160)};
const GY=1530;
function s1(t){const hit=2.5,v=t<2.1?t*900:1890+out(p(t,2.1,.4))*200;const sh=t>hit?Math.exp(-(t-hit)*5)*34:0;g.save();g.translate(Math.sin(t*90)*sh,Math.cos(t*77)*sh);
 bg(Y);ci(820,620,150,'#FFE08A');city(GY,v*.35,'#F4AE16');city(GY,v*.6+90,'#E89A0C',.6);road(GY,N,v);
 const after=p(t,hit,.35),k=out(after);
 const ox=t<hit?lerp(1500,835,p(t,1.95,.55)):835+k*45;
 car(ox,GY+62,.98,R,{flip:true,a:t<hit?-t*9:0,rot:k*.05,dent:k});
 car(lerp(-350,300,out(p(t,0,.8)))-k*30,GY+62,.98,C,{drv:1,a:t<hit?v/54:0,bob:t<hit?Math.sin(t*26)*3:0,rot:(t>2.1&&t<hit?.03:0)-k*.04,dent:k});
 const m=back(p(t,.95,.35))*(1-p(t,2.35,.12));if(m>0)at(395,1130,()=>{rr(-125,-92,250,170,40,'#fff');pa('M-60 70 L-85 130 L0 72Z','#fff');at(0,-8,()=>{rr(-34,-54,68,108,14,N);rr(-26,-42,52,78,6,T)},1,Math.sin(t*50)*.16);ci(105,-80,30,R);tx('۱',105,-78,38,'#fff')},m);
 if(t<hit){head('فقط یه لحظه',370,150,N,t,.15);head('حواست پرت بشه…',545,120,N,t,.95)}
 else{at(570,1330,()=>{star(300,12,.6,R);star(215,11,.6,'#fff')},back(p(t,hit,.25)),t*.12);for(let i=0;i<12;i++){const a=i*.52+.2,d=out(p(t,hit,.8))*520;at(570+Math.cos(a)*d,1330+Math.sin(a)*d*.8+Math.pow(t-hit,2)*260,()=>rr(-16,-16,32,32,5,[N,T,R,'#fff'][i%4]),1-p(t,hit+.5,.7),t*7+i)}
 at(540,470,()=>tx('بوووم!',0,0,270,N),lerp(2.2,1,out(p(t,hit,.2))),-.06)}
 g.restore();if(t>hit&&t<hit+.12){g.globalAlpha=.8;bg('#fff');g.globalAlpha=1}}
function s2(t){bg(R);rays(540,900,'rgba(255,255,255,.06)',t);road(GY,N,0);
 head('حالا خرجش با کیه؟',330,130,C,t,.25);
 const h=lerp(0,790,io(p(t,.45,.9)));g.save();g.translate(540,480);g.rotate(Math.sin(t*2.2)*.012);
 if(h>5){rr(-385,0,770,h,8,C);g.fillStyle=C;for(let i=0;i<14;i++){g.beginPath();g.moveTo(-385+i*55,h-3);g.lineTo(-357.5+i*55,h+28);g.lineTo(-330+i*55,h-3);g.fill()}
 g.save();g.beginPath();g.rect(-385,0,770,h);g.clip();tx('صورت‌حساب تصادف',0,90,62,N);ln([[-320,155],[320,155]],5,N);
 ['تعمیر ماشین طرف مقابل','هزینه‌ی درمان','دیه'].forEach((s,i)=>{const e=p(t,1+i*.45,.3);if(e>0){g.globalAlpha=e;tx(s,325+(1-out(e))*60,240+i*125,50,N,{al:'right',max:440,w:700});tx('؟؟؟',-325,240+i*125,60,R,{al:'left'});g.globalAlpha=1}});
 ln([[-320,600],[320,600]],5,N);tx('جمع کل:',325,695,62,N,{al:'right'});g.restore();
 const e=p(t,2.5,.22);if(e>0)at(-170,695,()=>{rr(-175,-62,350,124,20,R);tx('سنگین!',0,2,82,'#fff')},lerp(2.4,1,out(e)),-.09)}g.restore();
 rr(110,455,860,44,22,N);
 for(let i=0;i<4;i++){const q=(t*.7+i/4)%1;g.globalAlpha=.5*(1-q);ci(715+Math.sin(q*6+i)*24,1405-q*200,20+q*44,'#fff');g.globalAlpha=1}
 car(540,GY+70,.86,C,{dent:1,drv:1,rot:.015})}
function umb(e,y){const w=460*lerp(.12,1,e),h=lerp(430,300,e);ln([[540,y],[540,y+330]],18,N);g.beginPath();g.arc(505,y+330,35,0,Math.PI);g.lineWidth=18;g.strokeStyle=N;g.stroke();
 g.save();g.beginPath();g.moveTo(540-w,y);g.bezierCurveTo(540-w*.92,y-h*1.25,540+w*.92,y-h*1.25,540+w,y);for(let i=0;i<4;i++){const a=540+w-i*w/2;g.quadraticCurveTo(a-w/4,y-55*e,a-w/2,y)}g.closePath();g.fillStyle=Y;g.fill();g.clip();g.fillStyle='#F4AE16';for(const q of[-1,1]){g.beginPath();g.moveTo(540,y-h);g.quadraticCurveTo(540+q*w*.5,y-h*.8,540+q*w*.5,y+9);g.lineTo(540+q*w,y+9);g.quadraticCurveTo(540+q*w*.95,y-h*.9,540,y-h);g.fill()}g.restore();ci(540,y-h*.94,18,N)}
function s3(t){bg(T);rays(540,1050,'rgba(255,255,255,.07)',t);road(GY,N,0);
 const y=1170,e=back(p(t,.7,.5)),rise=lerp(500,0,out(p(t,.3,.5)));
 car(300,GY+66,.72,C,{drv:1});car(785,GY+66,.72,R,{flip:true});
 for(let i=0;i<11;i++){const s=1.0+i*.42,x=170+((i*337)%740),q=t-s;if(q<0||q>1.9)continue;const top=y-285+Math.pow(Math.abs(x-540)/460,2)*230,fall=.55;let px=x,py;if(q<fall)py=lerp(620,top,q/fall*q/fall);else{const b=q-fall,dir=x<540?-1:1;px=x+dir*b*620;py=top-b*480+b*b*1150}
 g.globalAlpha=q<.12?q/.12:1;at(px,py,()=>{rr(-42,-54,84,108,8,C);ln([[-22,-28],[22,-28]],7,N);ln([[-22,-6],[22,-6]],7,N);tx('؟',0,30,40,R)},1,Math.sin(i)*.4+(q>fall?(q-fall)*6:0));g.globalAlpha=1}
 g.save();g.translate(0,rise);umb(cl(e,0,1.1),y);g.restore();
 head('بیمه‌ی شخص ثالث',330,140,'#fff',t,.35);head('خسارت طرف مقابل رو می‌ده',478,82,Y,t,1.2);
 chip('خسارت مالی',765,625,430,C,N,p(t,2.3,.35));chip('خسارت جانی',315,625,430,C,N,p(t,2.8,.35))}
function s4(t){bg(N);ci(540,1080,lerp(0,470,back(p(t,.1,.5))),'#2A2F6B');
 const up=lerp(700,0,back(p(t,.2,.6)));const look=Math.sin(t*1.7)*8,happy=t>2.4;g.save();g.translate(540,1080+up);
 rr(-250,-60,500,620,120,'#454BA0');rr(-120,-330,240,280,80,'#454BA0');
 rr(-215,95,430,480,130,R);rr(-48,20,96,120,40,'#E09C72');
 at(look,-85+Math.sin(t*3)*4,()=>{ci(-128,10,30,'#E09C72');ci(128,10,30,'#E09C72');rr(-125,-135,250,285,118,'#F2B38A');pa('M-135-20 Q-150-175 0-180 Q150-178 135-20 Q118-90 40-98 Q-60-88-110-92 Q-128-70-135-20Z','#3a2430');
 const bl=(t%2.3)<.12?.1:1;for(const q of[-52,52]){at(q+look*.6,8,()=>ci(0,0,14,N),1,0,bl);ln([[q-24,-36-(happy?4:0)],[q+24,-36-(happy?4:0)+(happy?0:(q<0?-12:12))]],10,'#3a2430')}
 g.beginPath();if(happy){g.arc(0,62,42,.1,Math.PI-.1);g.closePath();g.fillStyle='#fff';g.fill()}else{g.ellipse(0,85,19,14,0,0,7);g.fillStyle='#8d3a35';g.fill()}});
 const b=io(p(t,1.9,.5));if(b>0){ln([[165,130],[lerp(165,-175,b),lerp(130,455,b)]],50,Y)}
 g.beginPath();g.arc(0,480,190,0,7);g.lineWidth=40;g.strokeStyle='#0f1130';g.stroke();rr(-180,458,360,44,20,'#0f1130');ci(0,480,58,'#0f1130');
 for(const q of[-1,1])ci(q*180,420,46,'#F2B38A');g.restore();
 g.fillStyle='#0f1130';g.fillRect(0,1610+up*.3,W,400);
 head('پس خودِ راننده چی؟',345,132,'#fff',t,.3,2.15);head('بیمه‌ی حوادث راننده',320,130,Y,t,2.4);head('حتی وقتی مقصر خودتی',465,82,'#fff',t,2.95);
 chip('درمان',850,610,290,C,N,p(t,3.5,.35));chip('نقص عضو',525,610,330,C,N,p(t,3.95,.35));chip('فوت',215,610,260,C,N,p(t,4.4,.35))}
function stamp(s,c,t,s0,s1,y){const e=p(t,s0,.18),q=1-p(t,s1,.2);if(e>0&&q>0){g.globalAlpha=Math.min(1,e*2)*q;at(540,y,()=>{rr(-330,-120,660,240,34,c);g.beginPath();g.roundRect(-308,-98,616,196,24);g.lineWidth=8;g.strokeStyle='#fff';g.stroke();tx(s,0,4,128,'#fff',{max:560})},lerp(2.3,1,out(e)),-.13);g.globalAlpha=1}}
function s5(t){bg(C);ci(120,1500,330,'#FFE3A3');ci(980,560,240,'#FFD9CF');const k=t>2.6?Math.exp(-(t-2.6)*6)*18:0;
 at(540+Math.sin(t*80)*k,lerp(2000,1060,back(p(t,.15,.5))),()=>{rr(-355,-375,730,790,50,'rgba(27,31,75,.14)');rr(-370,-395,740,790,50,'#fff');rr(-370,-395,740,190,[50,50,0,0],R);tx('بیمه‌نامه',0,-298,86,'#fff');for(const q of[-210,210])rr(q-17,-450,34,110,17,N);
 const f=cl((t-.7)/1.75,0,.9999)*10,n=Math.floor(f),fr=f-n,num=i=>['۱۰','۹','۸','۷','۶','۵','۴','۳','۲','۱','۰'][i],dn=t<.7?0:t>2.45?10:n;
 const face=i=>{tx(num(i),0,45,360,i>7?R:N);tx('روز تا پایان',0,300,64,N,{w:700})};
 if(t>4.35){tx('یک سال',0,20,170,T);tx('خیال راحت',0,210,110,N)}else{face(Math.min(10,t>.7&&t<2.45?dn+1:dn));if(t>.7&&t<2.45)at(0,-205,()=>{rr(-370,0,740,600,[0,0,50,50],'#fff');g.save();g.translate(0,205);face(dn);g.restore()},1,0,Math.max(.01,1-io(fr)))}});
 head('بیمه‌ت کی تموم می‌شه؟',350,122,N,t,.3,3.7);stamp('منقضی شد!',R,t,2.6,3.75,1130);
 head('یه روز هم عقب ننداز',350,126,N,t,3.9);if(t>4.4){at(885,1465,()=>{ci(0,0,120,T);ln([[-52,2],[-14,42],[56,-38]],28,'#fff')},back(p(t,4.55,.35)))}}
function s6(t){bg(Y);rays(540,620,'rgba(255,255,255,.17)',t);road(GY,N,t*500);
 car(lerp(-400,540,out(p(t,.3,1))),GY+66,.92,C,{drv:1,a:t*9,bob:Math.sin(t*24)*3});
 at(540,590,()=>{pa('M0-240 L205-165 V20 C205 145 105 215 0 262 C-105 215-205 145-205 20 V-165Z',N);g.beginPath();g.setLineDash([18,14]);g.arc(0,-5,128,0,7);g.lineWidth=6;g.strokeStyle=Y;g.stroke();g.setLineDash([]);tx(BRAND.logo,0,-2,86,'#fff',{max:200})},back(p(t,.35,.5))*(1+.02*Math.sin(t*Math.PI*2)));
 head(BRAND.name,955,96,N,t,.9);
 const e=back(p(t,1.5,.4));at(540,1125,()=>{rr(-410,-78,820,156,78,N);tx(BRAND.phone,-50,4,88,'#fff',{ltr:1,max:600});at(325,0,()=>{ci(0,0,56,T);pa('M-26-24 Q-14-36-6-22 L2-8 Q4-2-6 4 Q0 16 12 20 Q18 10 24 12 L36 20 Q42 28 30 36 Q14 44-12 18 Q-36-8-26-24Z','#fff')},1,Math.sin(t*40)*.16*(t%1<.5?1:0))},e*(1+.015*Math.sin(t*12.56)));
 head('همین امروز زنگ بزن',1262,68,N,t,2.1)}
const S=[[0,s1],[4,s2],[8,s3],[14,s4],[20,s5],[26,s6]],AC=[0,N,Y,R,T,N];
window.DUR=32;
window.render=t=>{let i=S.length-1;while(S[i][0]>t)i--;const l=t-S[i][0],d=.5;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 if(i&&l<d){S[i-1][1](t-S[i-1][0]);const w=(e,f)=>{g.save();g.beginPath();if(i%2){g.arc(540,1150,e*1500,0,7)}else{const x=lerp(-500,W+500,e);g.moveTo(-600,0);g.lineTo(x+250,0);g.lineTo(x-250,H);g.lineTo(-600,H);g.closePath()}g.clip();f();g.restore()};
 w(io(cl(l/.4)),()=>bg(AC[i]));w(io(cl((l-.1)/.4)),()=>S[i][1](l))}else S[i][1](l)};
window.ready=Promise.all([900,700].map(w=>document.fonts.load(w+' 40px Vazirmatn','سلام')));
if(!location.hash){let z=performance.now();ready.then(function f(){render((performance.now()-z)/1000%DUR);requestAnimationFrame(f)})}

const L=[];const log=(...a)=>{L.push(a.join(' '));let p=document.getElementById('testlog');if(!p){p=document.createElement('pre');p.id='testlog';document.body.append(p)}p.textContent=L.join('\n')};
window.addEventListener('error',e=>log('ERROR',e.message,e.lineno));
window.addEventListener('unhandledrejection',e=>log('REJECT',String(e.reason)));
const W=ms=>new Promise(r=>setTimeout(r,ms));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ok=(c,m)=>log(c?'PASS':'FAIL',m);
const st=()=>JSON.parse(localStorage.getItem('garden-v7'));
const pe=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,pointerType:'mouse'}));
const submit=()=>$('#dr form').requestSubmit();
(async()=>{try{
 location.hash='#/you/all';await W(1500);
 ok($('#markbtn').dataset.tip=='clipboard'&&!$('#side .sl'),'title, icon-only sidebar');
 ok($$('.sticky').filter(s=>getComputedStyle(s).display!='none').length==5&&$$('.sticky').filter(s=>getComputedStyle(s).display!='none').every(s=>s.querySelector('.av')),'own sticky avatars '+$$('.sticky').filter(s=>getComputedStyle(s).display!='none').length);
 // pins + bubble
 const pin=$('[data-id=blonde] .cpin');pin.click();await W(50);
 ok($('[data-id=blonde] .bub'),'bubble opens');
 $('[data-id=blonde] .bub [data-act=clike]').click();await W(50);
 ok($('[data-id=blonde] .bub .on'),'bubble like');
 $('[data-id=blonde] .cpin.on').click();await W(50);
 ok(!$('[data-id=blonde] .bub'),'bubble toggles closed');
 $('[data-id=blonde] .cpin').click();await W(30);document.body.click();await W(30);
 ok(!$('.bub'),'outside click closes');
 // reply from bubble
 $('[data-id=blonde] .cpin').click();await W(30);$('.bub [data-act=reply]').click();await W(400);
 ok($('#dr.on')&&$('#dr textarea').value.startsWith('@'),'reply prefill '+$('#dr textarea').value);
 $('#dr textarea').value+='agreed';submit();await W(50);
 ok(st().items.find(i=>i.id=='blonde').c.some(c=>c.re&&c.text.endsWith('agreed')),'reply saved');
 // comment
 $('#dr textarea').value='new top comment';submit();await W(50);
 ok($$('#dr .cm').some(e=>e.textContent.includes('new top comment')),'comment posted');
 // delete own
 const del=$$('#dr .cm .del').pop();del.click();await W(50);
 ok(!$$('#dr .cm').some(e=>e.textContent.includes('new top comment')),'comment deleted');
 // like tile
 const lb=$('[data-id=blonde] .soc [data-act=like]');const before=lb.textContent;lb.click();await W(50);
 ok($('[data-id=blonde] .soc [data-act=like]').textContent!=before,'tile like '+before+'->'+$('[data-id=blonde] .soc [data-act=like]').textContent);
 // moments
 $('[data-id=star] [data-act=talk]').click();await W(350);
 $('[data-tab=moments]').click();await W(50);
 $('#dr [name=t]').value='1:30';$('#dr textarea').value='here';submit();await W(50);
 ok(st().items.find(i=>i.id=='star').c.some(c=>c.t==90),'moment saved');
 ok($$('[data-id=star] .md').length==3,'timeline dots '+$$('[data-id=star] .md').length);
 // highlight
 $('[data-id=doorknobs] [data-act=talk]').click();await W(350);
 $('[data-tab=highlights]').click();await W(50);
 $('#dr [name=q]').value='Conversations, like improv scenes, start to sink if they sit still.';$('#dr [name=note]').value='yes';submit();await W(50);
 ok($('[data-id=doorknobs] mark').textContent.includes('improv'),'highlight on card');
 const m=$('[data-id=doorknobs] mark'),r=m.getBoundingClientRect();
 m.dispatchEvent(new MouseEvent('mouseover',{bubbles:true,clientX:r.left+5,clientY:r.top+5}));await W(50);
 ok($('#tip.on')&&$('#tip').textContent.includes('yes'),'highlight tooltip');
 // image pin
 $('[data-id=wave] [data-act=talk]').click();await W(350);
 $('[data-tab=moments]').click();await W(50);
 const pb=$('[data-pinbox]').getBoundingClientRect();
 $('[data-pinbox]').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:pb.left+pb.width*.7,clientY:pb.top+pb.height*.3}));await W(50);
 $('#dr textarea').value='the moon';submit();await W(50);
 ok(st().items.find(i=>i.id=='wave').c.some(c=>c.x>.6&&c.x<.8),'image pin saved');
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(350);
 ok(!$('#dr.on'),'esc closes drawer');
 // stickies
 window.scrollTo(0,1400);$('#stickybtn').click();await W(50);
 const n=$$('.sticky').filter(s=>getComputedStyle(s).display!='none').length;ok(n==6,'new sticky '+n);
 const ns=$$('.sticky').pop();ns.querySelector('.txt').innerText='hello';
 pe(document.body,'pointerdown',5,5);await W(50);
 ok(st().stickies.some(s=>s.text=='hello'),'sticky text saved');
 const s1=$('[data-sid=n1]'),b=s1.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;
 pe(s1,'pointerdown',x,y);pe(s1,'pointermove',x+300,y+200);pe(s1,'pointermove',x+400,y+300);pe(s1,'pointerup',x+400,y+300);await W(50);
 const n1=st().stickies.find(s=>s.id=='n1');ok(n1.anchor&&n1.anchor!='blonde','sticky drag re-anchored to '+n1.anchor);
 pe(document.body,'pointerdown',5,5);await W(30);
 pe($('[data-sid=n3]'),'pointerdown',300,300);pe($('[data-sid=n3]'),'pointerup',300,300);await W(50);
 ok($('[data-sid=n3].sel .stools'),'sticky toolbar');
 $('[data-sid=n3] [data-sact=color][data-v=lilac]').click();await W(30);
 $('[data-sid=n3] [data-sact=font][data-v=hand]').click();await W(30);
 $('[data-sid=n3] [data-sact=size][data-v=l]').click();await W(30);
 const n3=st().stickies.find(s=>s.id=='n3');ok(n3.color=='lilac'&&n3.font=='hand'&&n3.size=='l','sticky style '+JSON.stringify([n3.color,n3.font,n3.size]));
 $('[data-sid=n3] [data-sact=del]').click();await W(30);
 ok(!st().stickies.find(s=>s.id=='n3'),'sticky delete');
 $('#undo').click();await W(30);ok(st().stickies.find(s=>s.id=='n3'),'sticky undo');
 // toggles
 $('[data-show=mine]').click();await W(30);
 ok(getComputedStyle($('.cpin:not(.me)')).display=='none'&&getComputedStyle($('.sticky')).display!='none','mine hides others');
 $('[data-show=none]').click();await W(30);
 ok(getComputedStyle($('#stk')).display=='none'&&getComputedStyle($('.soc')).display!='none','none hides all, keeps likes');
 $('[data-show=all]').click();await W(30);
 // paste
 const dt=new DataTransfer();dt.setData('text/plain','https://open.spotify.com/track/0nrRP2bk19rLc0orkWPQk2');
 document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true}));await W(2500);
 const np=st().items[0];ok(np.kind=='spotify','paste spotify '+np.title+' / '+np.sub);
 const dt2=new DataTransfer();dt2.setData('text/plain','just a thought');
 document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt2,bubbles:true}));await W(50);
 ok(st().items[0].kind=='note','paste note');
 {const nid=S.items[0].id;ok(document.body.classList.contains('placing')&&els.get(nid).classList.contains('placing'),'paste enters place mode');
  const tg=$$('#view .w')[3],tid=tg.dataset.id,r=tg.getBoundingClientRect();
  pe(tg,'pointermove',r.right-5,r.top+20);await W(40);
  const ids=S.items.map(i=>i.id);ok(ids.indexOf(nid)==ids.indexOf(tid)+1,'piece follows the pointer');
  tg.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.right-5,clientY:r.top+20}));await W(40);
  ok(!document.body.classList.contains('placing')&&st().items.findIndex(i=>i.id==nid)==S.items.findIndex(i=>i.id==tid)+1,'click sets it down');}
 // arrange
 $('#editbtn').click();await W(30);
 const t=$('[data-id=blonde] .tools [data-act=size][data-v=s]');t.click();await W(30);
 ok(st().items.find(i=>i.id=='blonde').size=='s','resize');
 const sel=$('[data-id=star] .tools select');sel.value='feed';sel.dispatchEvent(new Event('change',{bubbles:true}));await W(30);
 ok(st().items.find(i=>i.id=='star').style=='feed','style switch');
 $('#editbtn').click();await W(30);
 // theme
 $('#themebtn').click();await W(30);$('[data-preset="2"]').click();await W(30);
 ok(document.documentElement.classList.contains('lite'),'paper theme lite');
 document.body.click();
 // text overlap audit: pins vs text
 const bad=[];
 $$('.cpin').forEach(p=>{const pr=p.getBoundingClientRect();const w=p.closest('.w');w.querySelectorAll('.body h3,.body p,.body .dir,.hlr,.soc').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(pr.right<tr.left||pr.left>tr.right||pr.bottom<tr.top||pr.top>tr.bottom))bad.push(w.dataset.id+':'+(t.className||t.tagName))})});
 ok(!bad.length,'pins clear of text '+bad.join(','));
 const sb=[];$$('.sticky').filter(s=>getComputedStyle(s).display!='none'&&s.dataset.sid.length==2&&s.dataset.sid!='n1').forEach(s=>{const r=s.getBoundingClientRect();$$('.w .body h3,.soc').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(r.right<tr.left||r.left>tr.right||r.bottom<tr.top||r.top>tr.bottom))sb.push(s.dataset.sid+'>'+t.closest('.w').dataset.id+':'+(t.className||t.tagName))})});
 ok(!sb.length,'stickies clear of titles '+sb.join(','));

 // ---- profiles / home / filters ----
 document.body.click();window.scrollTo(0,0);
 ok($('#who').textContent.includes('Your clipboard'),'title yours');
 ok(!$('[data-id=mbdtf]')||!$('[data-id=mbdtf]').isConnected,'theo item not on your board');
 $('#who').click();await W(30);ok($('#people.on')&&$$('#people [data-go]').length==9&&$('#people').textContent.includes('Today’s clipboard'),'switcher lists '+$$('#people [data-go]').length);
 $('#people [data-go=maya]').click();await W(80);
 ok(V.who=='maya'&&!V.all&&!$$('#view .w').length,'switcher opens a profile on its boards');
 location.hash='#/maya/all';await W(120);
 ok($('#who').textContent.includes('maya’s clipboard')&&$('[data-id=spirited]')?.isConnected,'maya board');
 ok($('#stickybtn').offsetParent===null&&$('#editbtn').offsetParent===null,'own-only buttons hidden');
 ok(getComputedStyle($('[data-sid=f1]')).display!='none'&&getComputedStyle($('[data-sid=n1]')).display=='none','stickies scoped to board');
 ok($('[data-sid=f1] .av').getAttribute('style').includes('cafe'),'friend sticky avatar (maya pfp)');
 $('[data-id=sos] [data-act=talk]').click();await W(350);$('#dr textarea').value='good pick';submit();await W(60);
 ok($('[data-id=sos] .cpin.me'),'my comment on maya item becomes Y pin');
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(300);
 $('[data-show=mine]').click();await W(30);
 ok(getComputedStyle($('[data-id=sos] .cpin.me')).display!='none'&&$$('[data-id=sos] .cpin:not(.me)').every(p=>getComputedStyle(p).display=='none'),'mine on friend board');
 $('[data-show=all]').click();
 $('#homebtn').click();await W(120);
 ok($('#who').textContent.includes('Today’s clipboard')&&$$('.dayh:not([hidden])').length>=3,'home days '+$$('.dayh:not([hidden])').map(x=>x.firstChild.textContent).join('/'));
 ok($$('.ownr').length==$$('.w').filter(w=>w.isConnected).length,'owner chips '+$$('.ownr').length);
 ok($$('.day')[0].querySelector('.dayh').hidden&&!$$('.dayh').some(d=>!d.hidden&&d.textContent.startsWith('Today')),'no Today heading');
 $('#fbtn').click();await W(30);ok($('#fpop.on')&&$('#fpop [data-filter=substack]'),'filter dropdown');
 $('#fpop [data-filter=spotify]').click();await W(60);
 ok($$('.w').filter(w=>w.isConnected).every(w=>w.classList.contains('k-spotify'))&&$('#fbtn').textContent.includes('Spotify'),'spotify filter '+$$('.w').filter(w=>w.isConnected).length);
 $('#fbtn').click();await W(30);$('#fpop [data-filter=film]').click();await W(60);ok($$('.w').filter(w=>w.isConnected).every(w=>w.classList.contains('k-film')),'film filter');
 $('#fbtn').click();await W(30);$('#fpop [data-filter=all]').click();await W(60);
 const bad2=[];
 $$('.cpin').forEach(p=>{const pr=p.getBoundingClientRect();const w=p.closest('.w');w.querySelectorAll('.body h3,.body p,.body .dir,.hlr,.soc,.ownr').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(pr.right<tr.left||pr.left>tr.right||pr.bottom<tr.top||pr.top>tr.bottom))bad2.push(w.dataset.id+':'+(t.className||t.tagName))})});
 ok(!bad2.length,'home pins clear '+bad2.join(','));
 const sb2=[];$$('.sticky').filter(s=>getComputedStyle(s).display!='none'&&s.dataset.sid.length==2&&s.dataset.sid!='n1').forEach(s=>{const r=s.getBoundingClientRect();$$('.w .body h3,.soc,.ownr').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(r.right<tr.left||r.left>tr.right||r.bottom<tr.top||r.top>tr.bottom))sb2.push(s.dataset.sid+'>'+t.closest('.w').dataset.id+':'+(t.className||t.tagName))})});
 ok(!sb2.length,'home stickies clear '+sb2.join(','));
 $('.ownr[data-go=priya]').click();await W(80);ok($('#who').textContent.includes('priya'),'owner chip navigates');
 const dt3=new DataTransfer();dt3.setData('text/plain','note from priya page');document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt3,bubbles:true}));await W(60);
 ok(st().items[0].by=='you'&&$('#toast.on'),'paste on friend board goes to yours');
 location.hash='#/you/all';await W(80);ok($('#who').textContent.includes('Your'),'hash route');

 // ---- content fullness ----
 const all=st().items;
 const per={};all.forEach(i=>{per[i.by]=(per[i.by]||0)+1});
 ok(['blonde','star','starry','doorknobs','wanderer','pastlives','damn','tinydesk','wave','mood','nihilism','lilies','rainbows','perfectdays','almond','fuji'].every(id=>all.find(i=>i.id==id)?.by=='you'),'your 16 restored');
 ok(['maya','theo','jules','ana','sam','priya','leo'].every(p=>per[p]>=9),'friends full '+JSON.stringify(per));
 const keys=all.map(i=>i.eid||i.img||i.url).filter(Boolean),dup=keys.filter((k,i)=>keys.indexOf(k)!=i);
 ok(!dup.length,'no duplicate media '+dup.join(','));
 for(const p of ['maya','theo','jules','ana','sam','priya','leo']){
   location.hash='#/'+p;await W(120);
   const bad3=[];
   $$('.cpin').forEach(q=>{const pr=q.getBoundingClientRect();const w=q.closest('.w');w.querySelectorAll('.body h3,.body p,.body .dir,.hlr,.soc').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(pr.right<tr.left||pr.left>tr.right||pr.bottom<tr.top||pr.top>tr.bottom))bad3.push(w.dataset.id+':'+(t.className||t.tagName))})});
   $$('.sticky').filter(s=>getComputedStyle(s).display!='none').forEach(s=>{const r=s.getBoundingClientRect();$$('.w .body h3,.soc').forEach(t=>{const tr=t.getBoundingClientRect();if(tr.width&&!(r.right<tr.left||r.left>tr.right||r.bottom<tr.top||r.top>tr.bottom))bad3.push(s.dataset.sid+'>'+t.closest('.w').dataset.id+':'+(t.className||t.tagName))})});
   ok(!bad3.length,p+' board clear '+bad3.join(','));
 }

 // ---- inline comment composer ----
 location.hash='#/theo/all';await W(120);
 ok($('[data-id=parasite] .soc .add')&&!$('[data-id=nothing]'),'comment button on friend item');
 location.hash='#/you/all';await W(120);ok(!$('[data-id=blonde] .soc .add'),'no comment button on own item');
 location.hash='#/theo/all';await W(120);
 $('[data-id=parasite] [data-act=compose]').click();await W(60);
 ok($('[data-id=parasite] [data-cmp] textarea')&&document.activeElement==$('[data-id=parasite] [data-cmp] textarea'),'composer opens focused');
 const w=$('[data-id=parasite]'),wr=w.getBoundingClientRect();
 $('[data-id=parasite] [data-cmp] textarea').value='the basement reveal';
 w.querySelector('.body').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:wr.left+wr.width*.3,clientY:wr.top+wr.height*.35}));await W(60);
 const tp=$('[data-id=parasite] .cpin.tmp');ok(tp&&Math.abs(parseFloat(tp.style.left)-30)<2&&$('[data-id=parasite] [data-cmp] textarea').value=='the basement reveal','click moves pin, keeps text');
 $('[data-id=parasite] [data-cmp]').requestSubmit();await W(60);
 const pc=st().items.find(i=>i.id=='parasite').c.find(c=>c.text=='the basement reveal');
 ok(pc&&pc.by=='you'&&Math.abs(pc.x-.3)<.02,'comment saved at spot');
 ok($('[data-id=parasite] .cpin.me')&&$('[data-id=parasite] .bub')?.textContent.includes('basement'),'pin + bubble shown');
 document.body.click();await W(30);
 $('[data-id=humble] [data-act=compose]').click();await W(60);
 $('[data-id=humble] [data-cmp] textarea').value='this shot';$('[data-id=humble] [data-cmp] [name=t]').value='1:05';$('[data-id=humble] [data-cmp]').requestSubmit();await W(60);
 ok(st().items.find(i=>i.id=='humble').c.some(c=>c.t==65&&c.by=='you'),'timed comment via composer');
 $('[data-id=humble] [data-act=compose]').click();await W(60);
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(40);
 ok(!$('[data-cmp]'),'esc cancels composer');
 $('#who').click();await W(40);
 const av=$('#people .av').getBoundingClientRect();ok(Math.abs(av.width-av.height)<1,'switcher avatars round '+av.width+'x'+av.height);
 document.body.click();
 ok($('.hr #fbtn'),'filter in header');

 // ---- pfps / lift / themes ----
 location.hash='#/you/all';await W(120);
 ok($('#who .av.pfp'),'pfp on by default');
 $('#themebtn').click();await W(40);$('[data-pfp="0"]').click();await W(60);
 ok(!$('#who .av.pfp')&&$('#who .av').textContent=='Y'&&!$('.cpin.pfp'),'pfp toggle off');
 $('[data-pfp="1"]').click();await W(60);ok($('.cpin.pfp')&&$('.sticky .av.pfp'),'pfp toggle on');
 document.body.click();
 const bgYou=getComputedStyle(document.documentElement).getPropertyValue('--bgimg');
 location.hash='#/leo';await W(120);const bgLeo=getComputedStyle(document.documentElement).getPropertyValue('--bgimg');
 location.hash='#/home';await W(120);const bgHome=getComputedStyle(document.documentElement).getPropertyValue('--bgimg');
 ok(bgYou!=bgLeo&&bgLeo!=bgHome&&bgYou!=bgHome,'distinct themes per board');
 location.hash='#/leo';await W(120);ok(getComputedStyle($('.clipg')).display=='none','no theme editing on friend board');
 location.hash='#/you/all';await W(120);
 const tile=$('[data-id=star]');tile.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));await W(30);
 ok($('[data-sid=n2]').classList.contains('lift'),'sticky lifts with tile hover');
 $('[data-sid=n2]').dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));await W(30);
 ok(tile.classList.contains('hov')||tile.matches(':hover'),'hovering sticky keeps tile lifted');
 document.body.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));await W(30);
 ok(!$('[data-sid=n2]').classList.contains('lift'),'lift clears');

 // ---- sticky resize + ownership ----
 location.hash='#/you/all';await W(150);
 {const el=$('[data-sid=n1]');const anc0=st().stickies.find(x=>x.id=='n1').anchor;const tape0=el.querySelector('.tape').offsetWidth,w0=el.offsetWidth;
  const r=el.querySelector('.rsz').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  pe(el.querySelector('.rsz'),'pointerdown',cx,cy);pe(el,'pointermove',cx+60,cy+40);pe(el,'pointerup',cx+60,cy+40);await W(80);
  const s=st().stickies.find(x=>x.id=='n1');
  ok(s.w>=w0+50&&$('[data-sid=n1]').offsetWidth>=w0+50,'sticky resizes ('+w0+'→'+(s.w||'?')+')');
  ok($('[data-sid=n1] .tape').offsetWidth==tape0,'tape stays the same size');
  ok(s.anchor==anc0,'resized sticky stays on its piece');}
 location.hash='#/home';await W(200);
 {const anc1=st().stickies.find(x=>x.id=='n1').anchor,el=$('[data-sid=n1]'),fr=$$('.w').find(w=>{const o=w.querySelector('.ownr');return o&&o.textContent.trim()!='you'});
  const a=el.getBoundingClientRect(),b=fr.getBoundingClientRect();
  pe(el,'pointerdown',a.left+30,a.top+30);pe(el,'pointermove',a.left+40,a.top+40);pe(el,'pointermove',b.left+b.width/2,b.top+b.height/2);pe(el,'pointerup',b.left+b.width/2,b.top+b.height/2);await W(80);
  {const q=st().stickies.find(x=>x.id=='n1');ok(q.anchor==anc1,"can't stick a note on a friend's piece");}}
 location.hash='#/maya/all';await W(150);
 ok(getComputedStyle($('#stickybtn')).display=='none'||getComputedStyle($('.clipg')).display=='none',"no sticky button on a friend's board");
 ok($$('.sticky').filter(s=>getComputedStyle(s).display!='none').every(s=>s.classList.contains('ro')),"friend's stickies are read-only");

 // ---- boards ----
 location.hash='#/maya';await W(200);
 ok($$('#prof .bcard:not(.ball)').length==3&&$('#prof .ball[href="#/maya/all"]'),'friend profile shows All pieces + their boards');
 location.hash='#/maya/b/b-maya-city';await W(200);
 ok($('#prof h1').textContent=='lonely city films'&&$$('#view .w').length==4,'board page shows only its pieces');
 location.hash='#/you';await W(200);
 ok($$('#prof .bcard:not(.bnew):not(.ball)').length==4&&$('#prof .bnew')&&$('#prof .ball'),'own profile: All pieces + boards + new board');
 ok(!$$('#view .w').length,'profile shows boards only, no pieces');
 location.hash='#/you/all';await W(200);ok($('#prof h1').textContent=='All pieces'&&$$('#view .w').length>10,'All pieces board shows everything');
 {const sv=$('[data-id=blonde] [data-act=save]');sv.click();await W(60);
  const row=[...$$('#bpop [data-bsave]')].find(b=>b.textContent.includes('paintings'));row.click();await W(60);
  ok(st().boards.find(b=>b.id=='b-you-paint').items.includes('blonde'),'save adds piece to a board');
  row.click();await W(60);ok(!st().boards.find(b=>b.id=='b-you-paint').items.includes('blonde'),'save again removes it');document.body.click();}
 location.hash='#/you';await W(150);$('[data-act=boardnew]').click();await W(60);$('#b-name').value='test board';$('#boardf').requestSubmit();await W(200);
 ok(location.hash.startsWith('#/you/b/')&&$('#prof h1').textContent=='test board','create board opens it');
 addText('just a note on this board');await W(100);
 ok($$('#view .w').length==1,'adding while on your board puts it there');
 location.hash='#/you/all';await W(200);
 selectSticky('n2');await W(40);const f0=parseFloat(getComputedStyle($('[data-sid=n2] .txt')).fontSize);
 $('[data-sid=n2] [data-sact=fs][data-v="1"]').click();await W(40);
 ok(parseFloat(getComputedStyle($('[data-sid=n2] .txt')).fontSize)>f0,'sticky text gets bigger');
 // finishes
 try{
  location.hash='#/you/all';await W(120);
  ok($('[data-id=wanderer]').classList.contains('fx-polaroid'),'seeded finish applied');
  $('#editbtn').click();await W(40);
  $('[data-id=star] [data-act=fxmenu]').click();await W(40);
  ok($('#fxpop.on')&&$$('#fxpop [data-fx]').length==FX_GROUPS.flatMap(g=>g[1]).length+1,'finish picker in arrange mode');
  const fx=f=>{$(`#fxpop [data-fx="${f}"]`).click()};
  fx('polaroid');await W(30);fx('taped');await W(30);fx('vintage');await W(30);fx('grain');await W(30);
  {const w=$('[data-id=star]'),it=S.items.find(i=>i.id=='star');
   ok(['polaroid','taped','vintage','grain'].every(f=>w.classList.contains('fx-'+f)),'finishes stack');
   ok(it.fx=='polaroid taped vintage grain','stacked finishes saved');
   ok(getComputedStyle(w.querySelector('.fxa'),'::before').content!='none'&&getComputedStyle(w,'::after').content!='none','tape and polaroid both draw');
   fx('stamp');await W(30);ok(w.classList.contains('fx-stamp')&&!w.classList.contains('fx-polaroid'),'one frame at a time');
   fx('stamp');await W(30);ok(!w.classList.contains('fx-stamp')&&w.classList.contains('fx-taped'),'tap again removes one');
   ok($('#fxpop .fxg button.on'),'picker stays open and current');
   $('#fxpop [data-bg=kraft]').click();await W(30);
   ok(it.bg=='kraft'&&w.classList.contains('has-mat')&&w.classList.contains('mat-kraft')&&parseFloat(getComputedStyle(w.querySelector('.body')).top)>=8,'background makes a mat');
   const cp=$('#fxpop .pick input');cp.value='#336699';cp.dispatchEvent(new Event('input',{bubbles:true}));await W(30);
   ok(it.bg=='#336699'&&getComputedStyle(w).backgroundColor=='rgb(51, 102, 153)','custom background color');
   $('#fxpop [data-bg=""]').click();await W(30);ok(!it.bg&&!w.classList.contains('has-mat'),'no background');
   $('#fxpop [data-bg=sage]').click();await W(30);
   $('#fxpop .fxclr').click();await W(30);
   ok(!w.className.includes('fx-')&&!('fx' in it)&&!it.bg&&!w.classList.contains('has-mat'),'clear all removes finishes and background');}
  document.body.click();await W(20);
  $('#editbtn').click();await W(30);
  location.hash='#/leo/all';await W(120);ok(!$('[data-id=dsotm] [data-act=fxmenu]'),'no finish picker on friends');
 }catch(e){log('THROW fx',e.message)}
 // sidebar, stickers, add panel, focus, XL
 try{
  location.hash='#/home';await W(120);
  $('#mebtn').click();await W(120);ok(V.who=='you'&&$('#mebtn').classList.contains('on'),'sidebar: your clipboard');
  ok(!$('#friends'),'no friends list in sidebar');
  location.hash=$('.flink').getAttribute('href');await W(150);ok(V.tab=='friends'&&$$('.frr').length==ORDER.length-1&&getComputedStyle($('#view')).display=='none','friends view lists friends');
  ok($('.frr .bcard[href^="#/maya/b/"]'),'friends view shows their boards');
  location.hash=$('.frh[href="#/maya"]').getAttribute('href');await W(150);ok(V.who=='maya'&&!V.tab&&$('.bstrip .bcard'),'friend profile opens with boards');
  $('#homebtn').click();await W(120);ok(V.who=='home','sidebar: today');
  location.hash='#/you/all';await W(120);
  $('#addbtn').click();await W(60);ok(dlg.open&&dlg.classList.contains('addd'),'add panel opens');
  ok($('#addgo').disabled,'add disabled when empty');
  $('#addurl').value='https://open.spotify.com/album/3mH6qwIy9crq0I9YQbOuDf\nsome thought';$('#addurl').dispatchEvent(new Event('input'));await W(30);
  ok($$('#apv .apr').length==2&&$('#apv').textContent.includes('Spotify')&&$('#apv').textContent.includes('Note'),'add preview detects kinds');
  ok($('#addgo').textContent=='Add 2'&&!$('#addgo').disabled,'add button counts');
  const bsel=$('#addto');const bid=bsel.options[1].value;bsel.value=bid;
  const c0=S.items.length;$('#addf').requestSubmit();await W(120);
  ok(S.items.length==c0+2&&!dlg.open,'add panel adds');
  ok(boardById(bid).items.includes(S.items.find(i=>i.kind=='note'&&i.desc=='some thought').id),'add panel puts it on the board');
  location.hash='#/you/all';await W(150);
  {const w=$('[data-id=blonde]'),c=w.querySelector('.capt');
   ok(w.classList.contains('hascap')&&c.textContent.includes('Ivy'),'demo caption is there');
   ok(getComputedStyle(c).visibility=='hidden','caption hidden until hover');
   ok(getComputedStyle(w).marginBottom=='0px','caption takes no space');
   ok(!$('.grid.capped')&&!$('.capadd'),'no reserved caption gap');
   ok($('[data-id=blonde] .soc .nb')&&!$('[data-id=blonde] .capadd'),'note button in actions');}
  location.hash='#/maya/all';await W(150);ok(!$('[data-id=spirited] .soc .nb'),'no note button on friends');
  // ---- demo friends ----
  location.hash='#/maya';await W(150);ok($('#who .demotag')&&$('.phead h1 .demotag'),'demo profile is labeled');
  location.hash='#/you';await W(150);ok(!$('#who .demotag'),'your clipboard is not a demo');
  {const d=demoState();ok(d.items.length>40&&d.items.every(i=>i.by!='you'&&i.at&&!i.c.some(c=>c.by=='you'))&&d.boards.length>10&&d.boards.every(b=>b.by!='you'&&b.onProfile),'demo state for accounts has only the friends');}
  // ---- books ----
  ok(parse('https://www.goodreads.com/book/show/28921.The_Remains_of_the_Day')?.kind=='book'&&parse('978-0-571-25869-4')?.kind=='book'&&parse('https://openlibrary.org/works/OL59048W')?.kind=='book'&&parse('https://app.thestorygraph.com/books/abc')?.kind=='book','book links and ISBNs parse');
  ok(slugTitle('https://www.goodreads.com/book/show/28921.The_Remains_of_the_Day')=='The Remains of the Day'&&bookTitle('Piranesi by Susanna Clarke | Goodreads').sub=='Susanna Clarke','book title fallbacks');
  location.hash='#/you/all';await W(150);
  {const w=$('[data-id=remains]');ok(w&&w.querySelector('.gr h3').textContent.includes('Remains')&&w.querySelector('.grst.read')&&$$('[data-id=remains] .grs .f').length==5,'shelf book shows status and stars');}
  location.hash='#/maya/all';await W(150);
  {const w=$('[data-id=normalpeople]');ok(w&&w.querySelector('.bk .bobj img')&&w.querySelector('.bkst').textContent.includes('63%')&&w.classList.contains('fx-taped')&&w.classList.contains('has-mat'),'cover book with progress and look');}
  ok(['kiss','terrace'].every(id=>$(`[data-id=${id}]`).className.includes('fx-'))&&$('[data-id=kiss]').classList.contains('fx-grain'),'friend demo looks');
  {const it=S.items.find(i=>i.id=='remains');openRecDlg(it);await W(30);ok($('#recf #r-q')&&$('#recf label[for=r-w]').textContent=='Finished','book rec extras');dlg.close();
   const c=recLink(it,'read it',"Jo",{r:'5',w:'2026-12-01',q:'what dignity is'}).split('#/rec/')[1];location.hash='#/rec/'+c;await W(150);
   ok($('#rec .rdiary').textContent.includes('Finished')&&$('#rec .rq mark').textContent=='what dignity is','book rec page');}
  location.hash='#/you/all';await W(150);
  {const it=S.items.find(i=>i.id=='blonde');$('[data-id=blonde] [data-act=rec]').click();await W(40);
   ok($('#recf .rmore #r-tr'),'music extras in rec dialog');dlg.close();
   const fm=S.items.find(i=>i.kind=='film'),fc=recLink(fm,'watch it',"Jo",{r:'4.5',lk:'1',w:'2026-12-18'}).split('#/rec/')[1];
   location.hash='#/rec/'+fc;await W(150);ok($('#rec .rdiary .rst .h')&&$$('#rec .rst .f').length==4&&$('#rec .rhrt')&&$('#rec .rnote header').textContent.includes('reviewed'),'film rec shows rating');
   location.hash='#/you/all';await W(150);
   $('[data-id=blonde] [data-act=rec]').click();await W(40);
   ok(dlg.open&&$('#recf #r-msg'),'rec dialog opens');
   const l=recLink(it,'play this loud','Sam'),code=l.split('#/rec/')[1],r=readRec(code);
   ok(r&&r.it.title=='Blonde'&&r.it.kind=='spotify'&&r.msg=='play this loud'&&r.from=='Sam'&&r.it.img,'rec link round-trips');
   ok(!readRec('not-a-rec')&&!readRec(b64u(JSON.stringify({k:'link',u:'javascript:alert(1)'}))),'bad rec links refused');
   dlg.close();location.hash='#/rec/'+code;await W(150);
   ok(!$('#rec').hidden&&$('#rec .rmsg').textContent=='play this loud'&&$('#rec .rnote header').textContent.includes('Sam')&&$('#rec .rart.sq img'),'rec page shows');
   $('#rec .racts [data-r=play]').click();await W(40);ok($('#rec .rart.live iframe'),'rec plays in place');
   const n0=S.items.length;$('#rec [data-r=keep]').click();await W(150);
   ok(S.items.length==n0+1&&S.items[0].title=='Blonde'&&ownerOf(S.items[0])=='you'&&$('#rec').hidden&&V.who=='you','rec added to your clipboard');
   S.items.shift();
   const fm2=S.items.find(i=>i.kind=='film'),fc2=recLink(fm2,'watch it alone','Jo',{r:'4',lk:'1'}).split('#/rec/')[1];
   location.hash='#/rec/'+fc2;await W(150);$('#rec [data-r=keep]').click();await W(150);
   {const k=S.items[0],el=$(`[data-id="${k.id}"]`);
    ok(k.rv&&k.rv.r=='4'&&k.rv.by=='jo'&&k.c.some(c=>c.by=='jo'&&c.text=='watch it alone'),'kept rec keeps review and comment');
    ok(el&&el.querySelector('.capt .rvl .rst')&&$$(`[data-id="${k.id}"] .capt .rst .f`).length==4,'review shows on the piece');
    S.items.shift();render();}
   location.hash='#/rec/'+code;await W(100);
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(100);ok($('#rec').hidden,'Esc closes rec');}
  location.hash='#/you/all';await W(150);
  $('[data-id=wanderer] [data-act=zoom]').click();await W(80);ok($('#focus .rs[data-id=wanderer] [data-f=rec]'),'send in viewer rail');closeFocus();await W(40);
  location.hash='#/maya/all';await W(150);
  location.hash='#/you/all';await W(150);
  $('[data-id=wanderer] [data-act=zoom]').click();await W(80);ok(!$('#focus').hidden&&focusId=='wanderer'&&$('#focus .rs[data-id=wanderer] .body').firstChild,'viewer opens on the piece');
  ok($$('#focus .rs').length==$$('#view .w').length,'viewer holds every piece in view');
  const rl=$('#focus .rs[data-id=wanderer] .rail');ok(rl&&rl.querySelector('[data-f=like]')&&rl.querySelector('[data-f=talk]')&&rl.querySelector('[data-f=pins]')&&rl.querySelector('[data-f=owner]'),'viewer rail');
  const wi=S.items.find(i=>i.id=='wanderer'),wl=!!wi.liked;rl.querySelector('[data-f=like]').click();await W(30);ok(!!wi.liked!=wl&&$('#focus .rs[data-id=wanderer] [data-f=like]').classList.contains('on')==!!wi.liked,'viewer like');
  const pinsB=S.reelPins!==false;$('#focus .rs[data-id=wanderer] [data-f=pins]').click();await W(30);ok($('#focus').classList.contains('nopins')==pinsB,'pins toggle');
  $('#focus .rs[data-id=wanderer] [data-f=pins]').click();await W(30);
  $('#focus .rs[data-id=wanderer] [data-f=talk]').click();await W(80);ok($('#focus.sheet-on .sheet .sl')&&$$('#focus .sheet .rc').length==wi.c.length,'comments sheet '+$$('#focus .sheet .rc').length);
  const nc=wi.c.length;$('#focus .sheet input').value='viewer test';$('#focus .sheet form').requestSubmit();await W(40);ok(wi.c.length==nc+1&&$('#focus .sheet').textContent.includes('viewer test'),'comment from viewer');
  const mine=$$('#focus .sheet [data-f=cdel]');ok(mine.length>=1,'delete on own comments');mine[mine.length-1].click();await W(40);ok(wi.c.length==nc,'delete from viewer');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(40);ok(!$('#focus').hidden&&!$('#focus.sheet-on'),'Esc closes sheet first');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));await W(60);ok(focusId&&focusId!='wanderer','viewer steps down');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(40);ok($('#focus').hidden,'viewer closes');
  $('#editbtn').click();await W(40);$('[data-id=wanderer] [data-act=size][data-v=xl]').click();await W(60);
  ok($('[data-id=wanderer]').classList.contains('s-xl')&&$('[data-id=wanderer]').offsetWidth>grid.clientWidth*.95,'XL spans the row');
  $('#editbtn').click();await W(30);
  // ratings, anchored pins, board notes
  {const b=S.boards.find(x=>x.by=='you'),id=b.items[0],it=S.items.find(x=>x.id==id);location.hash='#/you/b/'+b.id;await W(120);
   const star=n=>$(`#view .w[data-id="${id}"] [data-act=rate][data-n="${n}"]`);
   ok(star(4),'unrated own piece shows stars');star(4).click();await W(40);ok(it.rating==4&&$$(`#view .w[data-id="${id}"] .rate i.f`).length==4,'rate 4 stars');
   star(4).click();await W(40);ok(it.rating==null&&star(4),'same star clears, stars stay');
   {const r=star(3).getBoundingClientRect();star(3).dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+1,clientY:r.top+r.height/2}));await W(40);ok(it.rating==2.5&&$$(`#view .w[data-id="${id}"] .rate i.h`).length==1,'left half of a star gives a half star '+it.rating);delete it.rating;render();await W(30)}
   ok(!$('.ntile')&&$('[data-nt=add]'),'notes off until added');$('[data-nt=add]').click();await W(60);
   const ta=$('textarea[data-bn]');ok(ta&&ta.closest('.grid')&&!$('[data-nt=add]'),'notes tile in the grid');ta.value='hello notes';ta.dispatchEvent(new Event('input',{bubbles:true}));await W(20);ok(b.notes=='hello notes','notes saved to board');
   location.hash='#/you/all';await W(150);const im=S.items.find(x=>x.kind=='image'&&ownerOf(x)=='you'&&els.get(x.id)?.isConnected);if(im){await new Promise(r=>{const g=els.get(im.id).querySelector('.body img');if(!g||g.complete)r();else{g.onload=r;setTimeout(r,3000)}});im.c.push({id:'ancht',by:'you',at:Date.now(),text:'anchor',ix:.5,iy:.5});render();await W(60);ok(pinsFor(im).some(p=>p.c.id=='ancht'),'anchored pin placed');im.c=im.c.filter(c=>c.id!='ancht');render()}
   location.hash='#/you/b/'+b.id;await W(120);
   $('.ntile [data-nt=menu]').click();await W(20);ok(!$('.ntile .npop').hidden,'notes menu opens');
   for(const [f,v,cls] of [['look','ink','nl-ink'],['font','mono','nf-mono'],['fs','l','nfs-l'],['size','wide','nsz-wide'],['at','right','nat-right']]){$(`.ntile [data-nt=set][data-f=${f}][data-v=${v}]`).click();await W(30);ok($('.ntile').classList.contains(cls)&&b.note[f]==v,'notes '+f+' '+v)}
   {const t=$('.ntile').getBoundingClientRect(),g=$('.ntile').parentNode.getBoundingClientRect();ok(Math.abs(t.right-g.right)<4,'notes placed right')}
   $('.ntile [data-nt=set][data-f=at][data-v=end]').click();await W(40);ok($('.ntile')===$('.ntile').parentNode.lastElementChild,'notes at the end');
   {const ti=$('.ntile .ntitle');ti.value='Artists';ti.dispatchEvent(new Event('input',{bubbles:true}));await W(20);ok(b.note.title=='Artists','notes title saved')}
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(20);
   $('.ntile [data-nt=menu]').click();await W(20);$('.ntile [data-nt=remove]').click();await W(40);ok(!$('.ntile')&&$('[data-nt=add]')&&b.notes=='hello notes','hiding notes keeps text');
   $('[data-nt=add]').click();await W(40);ok($('.ntile textarea').value=='hello notes','re-adding brings text back');
   delete b.notes;delete b.note;render();await W(30);
   // adding pieces from other boards
   {const b2=S.boards.find(x=>x.by=='you'&&x.id!=b.id&&boardItems(x).some(i=>!b.items.includes(i.id)));
    $('[data-act=pickpieces]').click();await W(60);ok(dlg.open&&dlg.className=='pickd'&&$$('.pk').length,'piece picker opens');
    if(b2){$(`[data-pk-src="${b2.id}"]`).click();await W(40);ok($$('.pk').length==boardItems(b2).length,'picker shows another board');
     const it=boardItems(b2).find(i=>!b.items.includes(i.id)),n=b.items.length;$(`.pk[data-pk="${it.id}"]`).click();await W(40);
     ok(b.items.length==n+1&&b.items.at(-1)==it.id&&$(`.pk[data-pk="${it.id}"]`).classList.contains('on'),'tap adds to end');
     ok(els.get(it.id)?.isConnected,'added piece shows on the board');
     $(`.pk[data-pk="${it.id}"]`).click();await W(40);ok(b.items.length==n,'tap again takes it off')}
    else ok(false,'no second board in seed');
    const q=$('#pkq');q.value='zzzqqq';q.dispatchEvent(new Event('input',{bubbles:true}));await W(30);ok($('.pk0')&&document.activeElement.id=='pkq','search filters and keeps focus');
    $('.pkdone').click();await W(30);ok(!dlg.open,'Done closes the picker');
    $('[data-act=pickpieces]').click();await W(120);$('.pickd .x').click();await W(30);ok(!dlg.open,'× closes the picker')}
   location.hash='#/you';await W(80)}
  // friends (with a stand-in for the signed-in friend list)
  {const calls=[];let zf=false;PEOPLE.zed='#777';NAMES.zed='Zed Q';
   window.cloudFriends={people:()=>[{h:'zed',name:'Zed Q',friend:zf,addedMe:true}],set:(h,on)=>{calls.push(h+on);zf=on;if(on)ORDER.push(h);else ORDER.splice(ORDER.indexOf(h),1);render()}};
   location.hash='#/you/friends';await W(120);ok($('#frq'),'find people box');
   ok($('#frres').textContent.includes('Added you')&&$('#frres [data-fr=on][data-h=zed]').textContent=='Add back','added-you shows Add back');
   const q=$('#frq');q.value='@ze';q.dispatchEvent(new Event('input',{bubbles:true}));await W(20);ok($$('#frres .frrow').length==1,'search by handle');
   q.value='nobody';q.dispatchEvent(new Event('input',{bubbles:true}));await W(20);ok($('#frres .frnone'),'no match message');
   q.value='zed';q.dispatchEvent(new Event('input',{bubbles:true}));await W(20);
   $('#frres [data-fr=on]').click();await W(60);ok(calls[0]=='zedtrue'&&ORDER.includes('zed'),'add friend');
   ok($('.frl [data-fr=off][data-h=zed]'),'new friend listed with Friends button');
   location.hash='#/zed';await W(120);ok(V.who=='zed'&&$('.phead [data-fr=off]'),'friend profile shows Friends');
   $('.phead [data-fr=off]').click();await W(60);ok(calls[1]=='zedfalse'&&!ORDER.includes('zed')&&$('.phead [data-fr=on]'),'remove friend, can add again');
   ok(V.who=='zed','non-friend profile still opens');
   location.hash='#/home';await W(80);
   delete window.cloudFriends;delete PEOPLE.zed;delete NAMES.zed;location.hash='#/you';await W(80)}
  // arranging: click to select, arrow keys move, drag moves; boards keep their own order
  {location.hash='#/you/all';await W(150);$('#editbtn').click();await W(60);
   const ids=()=>[...$$('#view .w[data-id]')].map(w=>w.dataset.id);const o=ids(),key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
   const w0=$(`#view .w[data-id="${o[0]}"]`),r=w0.getBoundingClientRect();
   w0.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse',button:0,clientX:r.left+20,clientY:r.top+20}));dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));await W(40);
   ok(selId==o[0]&&$(`#view .w[data-id="${o[0]}"]`).classList.contains('sel'),'click selects a piece');
   key('ArrowRight');await W(60);ok(ids()[1]==o[0]&&ids()[0]==o[1],'→ moves one place');
   key('ArrowLeft');await W(60);ok(ids()[0]==o[0],'← moves back');
   key('ArrowDown');await W(60);ok(ids().indexOf(o[0])>1,'↓ moves down a row '+ids().indexOf(o[0]));
   {const d=ids().indexOf(o[0]);key('ArrowUp');await W(60);ok(ids().indexOf(o[0])<d,'↑ moves up a row')}
   key('Escape');await W(30);ok(!selId,'Esc deselects');
   const b=S.boards.find(x=>x.by=='you'&&x.items.length>2),bo=[...b.items];location.hash='#/you/b/'+b.id;await W(150);scrollTo(0,0);await W(30);
   const a0=$(`#view .w[data-id="${bo[0]}"]`),ra=a0.getBoundingClientRect(),a1=bo.slice(1).map(i=>$(`#view .w[data-id="${i}"]`)).find(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2<innerHeight-120}),rb=a1.getBoundingClientRect(),tid=a1.dataset.id;
   a0.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse',button:0,pointerId:1,clientX:ra.left+15,clientY:ra.top+15}));
   dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:ra.left+40,clientY:ra.top+40}));await W(40);
   dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:rb.left+rb.width/2,clientY:rb.top+rb.height/2}));await W(60);
   dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));await W(60);
   ok(b.items.indexOf(bo[0])==bo.indexOf(tid)&&b.items[0]!=bo[0],'drag reorders the board');ok(!$('.lifted'),'drop settles');
   b.items.splice(0,b.items.length,...bo);$('#editbtn').click();location.hash='#/you';await W(80)}
  // sections: titles on the background that start groups
  {const b=S.boards.find(x=>x.by=='you'&&x.items.length>2),bo=[...b.items],n0=boardItems(b).length;location.hash='#/you/b/'+b.id;await W(150);
   $('[data-sec-act=add]').click();await W(80);const mk=b.items.find(isSec),sid=mk.slice(4);
   ok(mk&&b.items[b.items.length-1]==mk&&$$('.day.bsec').length==1,'+ Section adds a section at the end');
   const tt=$(`[data-sec="${sid}"][data-f=title]`);ok(document.activeElement==tt,'new section title is focused');
   tt.textContent='Act two';tt.dispatchEvent(new Event('input',{bubbles:true}));tt.blur();await W(60);ok(b.secs[sid].title=='Act two','section title saved');
   ok(boardItems(b).length==n0&&$('.bmeta span').textContent.startsWith(n0+' '),'sections are not counted as pieces');
   b.items.splice(b.items.indexOf(mk),1);b.items.splice(1,0,mk);render();await W(60);
   const days=$$('#view .day');ok(days.length==2&&days[1].querySelectorAll('.w').length==bo.length-1,'pieces after a section group under it');
   $(`[data-sec-act=look][data-v=series][data-sec-id="${sid}"]`).click();await W(40);ok($('.day.look-series')&&b.secs[sid].look=='series','series look');
   $(`[data-sec-act=up][data-sec-id="${sid}"]`).click();await W(60);ok(b.items.indexOf(mk)==1,'the untitled top group stays on top');
   b.items.splice(3,0,'sec:yy');b.secs.yy={title:'Act three'};render();await W(40);
   $(`[data-sec-act=down][data-sec-id="${sid}"]`).click();await W(60);ok(b.items[1]=='sec:yy'&&b.items.indexOf(mk)>b.items.indexOf('sec:yy'),'move section down past the next one');
   $(`[data-sec-act=up][data-sec-id="${sid}"]`).click();await W(60);ok(b.items[1]==mk,'move section up');
   b.items.splice(b.items.indexOf('sec:yy'),1);delete b.secs.yy;render();await W(30);
   $(`[data-sec-act=del][data-sec-id="${sid}"]`).click();await W(60);ok(!b.items.some(isSec)&&!b.secs[sid]&&b.items.length==bo.length,'remove section keeps pieces');
   V.preview=true;b.items.splice(1,0,'sec:zz');b.secs.zz={title:'',look:'line'};render();await W(40);ok($('.day.bsec.bare')&&!$('.day.bsec [contenteditable]'),'visitor sees an untitled section as a plain divider');
   {const fl=focusList();const order=[...$$('#view .w[data-id]')].map(w=>({id:w.dataset.id,r:w.getBoundingClientRect()}));ok(fl.length==order.length&&fl[0]==order.sort((x,y)=>Math.abs(x.r.top-y.r.top)>8?x.r.top-y.r.top:x.r.left-y.r.left)[0].id,'viewer follows reading order');
    const last=fl[fl.length-1];ok($$('#view .day')[$$('#view .day').length-1].contains($(`#view .w[data-id="${last}"]`)),'viewer ends in the last section')}
   V.preview=false;b.items.splice(b.items.indexOf('sec:zz'),1);delete b.secs.zz;location.hash='#/you';await W(80)}
 }catch(e){log('THROW new',e.message,e.stack.split('\n')[1])}
 // ---- other people's data is cleaned before it is drawn
 try{
   const P='x"\'><img src=x onerror="window.__pwn=1">';
   const it=tidyItem({id:'ev'+P,kind:'nope'+P,style:P,size:P,title:P,img:'https://e.co/a.jpg'+P,url:'javascript:alert(1)',c:'no',tint:P,start:NaN});
   ok(it.kind=='link'&&!it.style&&!it.size,'unknown kind, look and size are dropped');
   ok(it.title==P,'free text is kept as written (escaped when drawn)');
   ok(!/["'<>]/.test(it.id+it.tint)&&!/["'()<> ]/.test(it.img)&&!('url' in it)&&!('start' in it)&&Array.isArray(it.c),'ids, colors and links lose quotes and brackets; bad links and numbers go');
   const u=tidyUser({handle:'bad handle',color:'red;"><b>',photo:"https://e.co/p.jpg');x:url(",theme:{dots:'no'}});
   ok(u.handle=='someone'&&!u.color&&!u.theme&&!/['()]/.test(u.photo),'profile color, photo and theme are checked');
   S.items.unshift({...it,id:'evx',by:'maya'});PEOPLE.zz=u.color||'#555';location.hash='#/home';await W(120);
   ok(!window.__pwn&&$('#view .w[data-id=evx]'),'a hostile piece draws without running anything');
   S.items.splice(S.items.findIndex(i=>i.id=='evx'),1);delete PEOPLE.zz;render();
   ok(readRec(btoa(JSON.stringify({k:'spotify',u:'https://open.spotify.com/x',p:'a"b',n:'#fff" onclick="x'})))?.it.stype=='ab','rec links are cleaned too');
 }catch(e){log('THROW tidy',e.message,e.stack.split('\n')[1])}
 // ---- popups close on navigation; a form can't be sent twice
 try{
   location.hash='#/you';await W(60);openAdd();await W(40);location.hash='#/home';await W(80);
   ok(!dlg.open,'going somewhere else closes an open popup');
   location.hash='#/you';await W(60);openAdd();await W(40);const n0=S.items.length;
   $('#addurl').value='https://www.youtube.com/watch?v=bbbbbbbbbbb';const f=$('#addf');f.requestSubmit();f.requestSubmit();await W(200);
   ok(S.items.length==n0+1,'pressing add twice adds once');
   S.items.splice(S.items.findIndex(i=>i.eid=='bbbbbbbbbbb'),1);render();
 }catch(e){log('THROW nav',e.message,e.stack.split('\n')[1])}
}catch(e){log('THROW',e.message,e.stack.split('\n')[1])}
 log('DONE');
})();

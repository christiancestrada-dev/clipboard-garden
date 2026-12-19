// Left sidebar: navigation, friends list, the "more" menu

function renderSide(){
  const me=$('#mebtn');
  const fa=face('you'),cls=`av${fa.cls}`;
  const html=`<i class="${cls}" style="${fa.style}">${fa.txt}</i><span class="sl">${esc(NAMES.you||'Your clipboard')}</span>`;
  if(me._h!==html){me.innerHTML=html;me._h=html}
  me.classList.toggle('on',V.who=='you');
  const today=w=>S.items.some(i=>ownerOf(i)==w&&dayKey(i.at)==dayKey(Date.now()));
  const fr=ORDER.filter(w=>w!='you').map(w=>`<button class="nv${V.who==w?' on':''}" data-go="${w}" type="button" title="${esc(possessive(w))}">${avatar(w)}<span class="sl">${esc(NAMES[w]||w)}</span>${today(w)?'<i class="dot" title="Posted today"></i>':''}</button>`).join('');
  const f=$('#friends');if(f._h!==fr){f.innerHTML=fr;f._h=fr}
}

$('#mebtn').onclick=()=>go('you');

const morePop=$('#more');
$('#morebtn').onclick=e=>{
  const on=!morePop.classList.contains('on');closePops();if(!on)return;
  const signed=!!window.cloudOn,cloud=!!window.cloudAuth;
  morePop.innerHTML=
    `<button data-go="home" type="button">Today’s clipboard</button><button data-go="you" type="button">Your clipboard</button>`+
    (innerWidth<=700?`<button type="button" data-more="sticky">New sticky note</button><button type="button" data-more="arrange">Arrange</button><button type="button" data-more="theme">Theme</button>`:'')+
    `<button type="button" data-more="people">Switch clipboard…</button>`+
    (cloud?`<hr>`+(signed?`<button data-cloud="invite" type="button">Invite a friend</button><button data-cloud="signout" type="button">Sign out</button>`:`<button data-cloud="open" type="button">Sign in</button>`):'');
  morePop.classList.add('on');place(morePop,e.currentTarget);e.currentTarget.classList.add('on');
};
morePop.addEventListener('click',e=>{
  const b=e.target.closest('[data-more]');if(!b)return;
  closePops();
  const k=b.dataset.more;
  if(k=='people')return setTimeout(()=>$('#who').click());
  if(V.who!='you'&&k!='theme')go('you');
  setTimeout(()=>{
    if(k=='sticky')$('#stickybtn').click();
    if(k=='arrange')$('#editbtn').click();
    if(k=='theme'){renderTheme();theme.classList.add('on');place(theme,$('#morebtn'))}
  },60);
});

// Accounts and sync (Firebase Auth + Firestore). Loaded as a module after the app.
//
// Signed out, the site is the demo: sample friends, saved only in this browser.
// Signed in with a profile, S is rebuilt from the database and every change you make
// is written back. Inside the app the signed-in person is always 'you', so the rest
// of the code doesn't need to know about accounts; this file maps 'you' <-> your handle.

import { FIREBASE_CONFIG } from './firebase-config.js';
// The Firebase SDK (~500 KB) loads only for people who are signed in or start signing
// in. Signed-out visitors, the demo, never download it.
const SDK = 'https://www.gstatic.com/firebasejs/12.6.0/';

const ready = () => document.documentElement.classList.remove('booting');
const SIGNED_FLAG = 'clip-signed-in', PREFS = 'clip-prefs';

if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) {
  ready();
} else {
  document.body.classList.add('cloud-ready');
  const PENDING = 'clip-auth-pending';
  let booting = null;
  const boot = () => booting ||= (async () => {
  const [{ initializeApp }, {
    getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut
  }, {
    initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc,
    deleteDoc, updateDoc, collection, query, where, onSnapshot, writeBatch, arrayUnion, arrayRemove
  }] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(SDK + f)));
  const app = initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

  let me = null;           // { uid, handle, name, ... }
  // Demo friends ride along with every account: their look is captured here before
  // the real people replace PEOPLE, and their pieces are rebuilt fresh on sign-in.
  // They live only in this browser and are never written to the database.
  const DEMO_LOOK = Object.fromEntries([...DEMO].map(h => [h, { color: PEOPLE[h], pfp: PFP[h], theme: FRIEND_THEMES[h] }]));
  let demo = { items: [], stickies: [], boards: [] };
  const isDemo = it => DEMO.has(ownerOf(it));
  const users = new Map(); // uid -> profile
  const raw = { items: new Map(), comments: new Map(), highlights: new Map(), stickies: new Map(), boardsPub: new Map(), boardsMine: new Map() };
  const rawOf = col => col == 'boards' ? { get: id => raw.boardsMine.get(id) || raw.boardsPub.get(id), has: id => raw.boardsMine.has(id) || raw.boardsPub.has(id) } : raw[col];
  const shadow = new Map(); // path -> canonical JSON of what the server has, for docs we own
  const likeShadow = new Map(); // path -> did I like it, per the server
  const unsubs = [];
  const handleOf = uid => (me && uid == me.uid) ? 'you' : (users.get(uid)?.handle || 'someone');
  const uidOfHandle = h => h == 'you' ? me.uid : [...users.values()].find(u => u.handle == h)?.uid;

  /* ---------- canonical forms (what we write for docs we own) ---------- */
  const LOCAL = ['c', 'hl', 'liked', 'fav', 'favBy', 'loading', 'start', 'likedBy', 'uid', 'by', 'item', 'l', 'likes'];
  function clean(o) {
    const out = {};
    for (const k of Object.keys(o).sort()) {
      if (LOCAL.includes(k)) continue;
      const v = o[k];
      if (v === undefined || v === null || v === '' || typeof v == 'function') continue;
      out[k] = v;
    }
    return out;
  }
  const J = o => JSON.stringify(o);

  // The database refuses text past these lengths (firestore.rules), and a refused
  // write is rolled back, so a long title would vanish. Trim to fit instead.
  const LIMITS = { items: { title: 500, desc: 2000 }, comments: { text: 2000 }, highlights: { q: 600, note: 300 }, stickies: { text: 1000 }, boards: { name: 60, desc: 200 } };
  const fit = (col, o) => { for (const [k, n] of Object.entries(LIMITS[col])) if (typeof o[k] == 'string' && o[k].length > n) o[k] = o[k].slice(0, n); return o; };
  // Desired state of every doc we own, built from S.
  function desired() {
    const d = new Map();
    let ord = 0;
    S.items.forEach(it => {
      if (isDemo(it)) return;
      if (ownerOf(it) == 'you') d.set('items/' + it.id, fit('items', { ...clean(it), ord: ord++ }));
      it.c.forEach(c => { if (c.by == 'you') d.set('comments/' + c.id, fit('comments', { ...clean(c), item: it.id })); });
      it.hl.forEach(h => { if (h.by == 'you') d.set('highlights/' + h.id, fit('highlights', { ...clean(h), item: it.id })); });
    });
    S.stickies.forEach(s => { if ((s.by || 'you') == 'you') d.set('stickies/' + s.id, fit('stickies', clean(s))); });
    S.boards.forEach(b => { if (b.by == 'you') d.set('boards/' + b.id, fit('boards', { ...clean(b), private: !!b.private, onProfile: b.onProfile !== false, items: b.items || [] })); });
    return d;
  }
  // My likes per the UI.
  function desiredLikes() {
    const d = new Map();
    S.items.forEach(it => {
      if (isDemo(it)) return;
      if (it.liked != null) d.set('items/' + it.id, !!it.liked);
      it.c.forEach(c => d.set('comments/' + c.id, !!c.l));
    });
    return d;
  }

  /* ---------- writing ---------- */
  let syncTimer = null, writing = false, pending = false, loaded = false;
  // Paths S held at the last load or sync. Only these can be deleted, so data that
  // hasn't arrived yet is never mistaken for something you removed.
  let lastWant = new Set();
  function scheduleSync() { if (!me) return; pending = true; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 350); }
  async function sync() {
    if (!me || writing || !loaded) return;
    clearTimeout(syncTimer); pending = false;
    writing = true;
    try {
      const want = desired(), ops = [];
      for (const [path, data] of want) {
        const j = J(data);
        if (shadow.get(path) === j) continue;
        const isNew = !shadow.has(path);
        shadow.set(path, j);
        const full = { ...data, id: path.split('/')[1], uid: me.uid, by: me.handle };
        if (isNew && (path.startsWith('items/') || path.startsWith('comments/'))) full.likedBy = [];
        ops.push(setDoc(doc(db, path), isNew ? full : keepLikes(path, full)));
      }
      for (const path of lastWant) {
        if (!want.has(path) && shadow.has(path)) { shadow.delete(path); ops.push(deleteDoc(doc(db, path))); }
      }
      lastWant = new Set(want.keys());
      for (const [path, liked] of desiredLikes()) {
        if (!rawOf(path.split('/')[0]).has(path.split('/')[1])) continue;
        if ((likeShadow.get(path) || false) === liked) continue;
        likeShadow.set(path, liked);
        ops.push(updateDoc(doc(db, path), { likedBy: liked ? arrayUnion(me.uid) : arrayRemove(me.uid) }));
      }
      if (prefsDirty()) ops.push(updateDoc(doc(db, 'users', me.uid), { theme: S.theme }));
      const res = await Promise.allSettled(ops);
      const bad = res.find(r => r.status == 'rejected');
      if (bad) { console.warn('sync', bad.reason); toast(bad.reason?.code == 'permission-denied' ? "Couldn't save that change." : "Couldn't save a change. Check your connection."); }
    } finally { writing = false; }
  }
  // A full overwrite (so fields removed locally go away) that keeps the server's likedBy.
  function keepLikes(path, full) {
    const [col, id] = path.split('/');
    const cur = rawOf(col).get(id);
    return cur && 'likedBy' in cur ? { ...full, likedBy: cur.likedBy } : full;
  }
  let themeShadow = '';
  const prefsDirty = () => { const j = J(S.theme); if (j === themeShadow) return false; themeShadow = j; return true; };

  /* ---------- reading ---------- */
  function listen(col, q, key = col) {
    unsubs.push(onSnapshot(q, snap => {
      snap.docChanges().forEach(ch => {
        const d = ch.doc.data(), path = col + '/' + ch.doc.id;
        if (ch.type == 'removed') {
          raw[key].delete(ch.doc.id);
          if (key != 'boardsPub') { if (d.uid == me.uid) shadow.delete(path); likeShadow.delete(path); }
          return;
        }
        raw[key].set(ch.doc.id, d);
        if (d.uid == me.uid && !snap.metadata.hasPendingWrites) {
          const mine = col == 'boards' ? { ...clean(d), private: !!d.private, onProfile: d.onProfile !== false, items: d.items || [] } : clean(d);
          if (col == 'comments' || col == 'highlights') mine.item = d.item;
          shadow.set(path, J(mine));
        }
        if ('likedBy' in d) likeShadow.set(path, d.likedBy.includes(me.uid));
      });
      rebuildSoon();
    }, err => console.warn(col, err)));
  }

  let rebuildTimer = null, firstLoad = true;
  function rebuildSoon() { clearTimeout(rebuildTimer); rebuildTimer = setTimeout(rebuild, firstLoad ? 120 : 30); }
  function rebuild() {
    if (writing) { rebuildSoon(); return; }
    if (pending && loaded) { sync().then(rebuildSoon); return; }
    const prev = new Map(S.items.map(i => [i.id, i]));
    const byItem = col => { const m = new Map(); raw[col].forEach(x => { if (!m.has(x.item)) m.set(x.item, []); m.get(x.item).push(x); }); return m; };
    const cs = byItem('comments'), hs = byItem('highlights');
    const likers = d => (d.likedBy || []);
    const items = [...raw.items.values()].map(d => {
      const old = prev.get(d.id) || {};
      const lb = likers(d);
      const it = { ...tidyItem(clean(d)), by: handleOf(d.uid), at: d.at || Date.now(),
        liked: lb.includes(me.uid), fav: lb.filter(u => u != me.uid).length, favBy: lb.filter(u => u != me.uid).map(handleOf),
        c: (cs.get(d.id) || []).sort((a, b) => a.at - b.at).map(c => ({ ...tidy(clean(c)), by: handleOf(c.uid), l: likers(c).includes(me.uid), likes: likers(c).filter(u => u != me.uid).length })),
        hl: (hs.get(d.id) || []).sort((a, b) => a.at - b.at).map(h => ({ ...tidy(clean(h)), by: handleOf(h.uid) })) };
      delete it.ord;
      for (const k of ['tint', 'start', 'loading']) if (old[k] != null && it[k] == null) it[k] = old[k];
      it._ord = d.ord ?? 0;
      return it;
    }).sort((a, b) => a.by == b.by ? a._ord - b._ord : a.by < b.by ? -1 : 1);
    items.forEach(i => delete i._ord);
    const live = x => DEMO.has(x.by);
    S.items = [...items, ...demo.items.filter(live)];
    S.stickies = [...raw.stickies.values()].map(d => ({ ...tidy(clean(d)), by: handleOf(d.uid) })).concat(demo.stickies.filter(live));
    S.boards = [...new Map([...raw.boardsPub, ...raw.boardsMine]).values()].map(d => ({ ...tidy(clean(d)), by: handleOf(d.uid), private: !!d.private, onProfile: d.onProfile !== false, items: tidy(Array.isArray(d.items) ? d.items : []) })).concat(demo.boards.filter(live));
    firstLoad = false;
    lastWant = new Set(desired().keys());
    if (!loaded) { loaded = true; pending = false; clearTimeout(syncTimer); }
    render(); routeIfStale(); if (openId) renderDrawer();
    ready();
  }

  /* ---------- people ---------- */
  function applyPeople() {
    for (const k of Object.keys(PEOPLE)) delete PEOPLE[k];
    for (const k of Object.keys(PFP)) delete PFP[k];
    for (const k of Object.keys(FRIEND_THEMES)) delete FRIEND_THEMES[k];
    for (const k of Object.keys(NAMES)) delete NAMES[k];
    ORDER.length = 0; ORDER.push('you');
    // Everyone's name and face are known (their comments show anywhere), but only
    // the people you've added are your friends: the switcher, your Friends tab, home.
    const fr = new Set(me.friends || []);
    [...users.values()].sort((a, b) => a.handle.localeCompare(b.handle)).forEach(u => {
      const h = handleOf(u.uid);
      PEOPLE[h] = u.color || '#555';
      NAMES[h] = u.name || u.handle;
      if (u.photo) PFP[h] = [u.photo, '50% 50%', 'cover'];
      if (h != 'you') { if (fr.has(u.uid)) ORDER.push(h); if (u.theme) FRIEND_THEMES[h] = u.theme; }
    });
    // every account is friends with the demos, unless a real person holds that handle
    for (const h of Object.keys(DEMO_LOOK)) {
      if (h in PEOPLE) { DEMO.delete(h); continue; }
      DEMO.add(h);
      const l = DEMO_LOOK[h];
      PEOPLE[h] = l.color; if (l.pfp) PFP[h] = l.pfp; if (l.theme) FRIEND_THEMES[h] = l.theme;
      ORDER.push(h);
    }
    HANDLES.you = me.handle;
  }

  /* ---------- start / stop ---------- */
  let creating = false;
  async function start(user, force) {
    if ((creating && !force) || me) return;
    const snap = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
    if (!snap || !snap.exists()) {
      localStorage.removeItem(SIGNED_FLAG); ready();
      openAuth('profile');
      if ($('#a-name') && user.displayName) $('#a-name').value = user.displayName;
      return;
    }
    me = snap.data();
    localStorage.setItem(SIGNED_FLAG, '1');
    window.cloudOn = true;
    document.body.classList.add('signed-in');
    const prefs = (() => { try { return JSON.parse(localStorage.getItem(PREFS)) || {}; } catch { return {}; } })();
    S.theme = me.theme || S.theme; themeShadow = J(S.theme);
    S.themes = prefs.themes || {}; S.pfp = prefs.pfp !== false; S.show = prefs.show || 'all';
    S.items = []; S.stickies = []; S.boards = [];
    demo = demoState();
    unsubs.push(onSnapshot(collection(db, 'users'), snap => {
      users.clear(); snap.forEach(d => users.set(d.id, tidyUser(d.data())));
      if (users.has(me.uid)) me = { ...me, ...users.get(me.uid) };
      // Accounts from before friend lists start friends with everyone who was here.
      if (!Array.isArray(me.friends) && !snap.metadata.fromCache) {
        me.friends = [...users.keys()].filter(u => u != me.uid);
        updateDoc(doc(db, 'users', me.uid), { friends: me.friends }).catch(e => console.warn('friends', e));
      }
      applyPeople(); rebuildSoon();
    }));
    window.cloudFriends = {
      people: () => [...users.values()].filter(u => u.uid != me.uid && u.handle).map(u => ({
        h: u.handle, name: u.name || u.handle,
        friend: (me.friends || []).includes(u.uid), addedMe: (u.friends || []).includes(me.uid) })),
      set: (h, on) => {
        const uid = uidOfHandle(h); if (!uid || uid == me.uid) return;
        const f = new Set(me.friends || []); on ? f.add(uid) : f.delete(uid);
        me.friends = [...f]; applyPeople(); render();
        updateDoc(doc(db, 'users', me.uid), { friends: on ? arrayUnion(uid) : arrayRemove(uid) })
          .catch(() => { toast("Couldn't save that. Try again."); });
      },
    };
    listen('items', collection(db, 'items'));
    listen('comments', collection(db, 'comments'));
    listen('highlights', collection(db, 'highlights'));
    listen('stickies', collection(db, 'stickies'));
    listen('boards', query(collection(db, 'boards'), where('private', '==', false)), 'boardsPub');
    listen('boards', query(collection(db, 'boards'), where('uid', '==', me.uid)), 'boardsMine');
    route();
  }
  window.cloudSync = scheduleSync;
  window.cloudPrefs = () => { try { localStorage.setItem(PREFS, J({ themes: S.themes, pfp: S.pfp, show: S.show })); } catch {} };

  onAuthStateChanged(auth, user => {
    if (user) { sessionStorage.removeItem(PENDING); start(user); }
    else { localStorage.removeItem(SIGNED_FLAG); sessionStorage.removeItem(PENDING); ready(); }
  });

  /* ---------- sign in / create account ---------- */
  const err = m => { const e = $('#autherr'); if (e) { e.textContent = m; e.hidden = !m; } };
  const msg = e => ({
    'auth/invalid-credential': 'Wrong email or password.', 'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'No account with that email.', 'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
    'auth/weak-password': 'Use at least 6 characters.', 'auth/invalid-email': "That email doesn't look right.",
    'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'permission-denied': "Couldn't save your profile. Try again."
  })[e?.code] ?? (e?.message || 'Something went wrong.');

  const G = `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>`;
  function openAuth(mode = 'signin') {
    closePops();
    const prof = `<label for="a-name">Name</label><input id="a-name" maxlength="40" autocomplete="name" required>
      <label for="a-handle">Username</label><input id="a-handle" maxlength="20" autocapitalize="off" autocomplete="username" pattern="[a-z0-9_]{2,20}" required>`;
    const body = mode == 'profile'
      ? `<h2>Finish your account</h2>${prof}<div class="row"><button type="button" data-auth="signout">Sign out</button><span style="flex:1"></span><button type="submit">Join</button></div>`
      : mode == 'create'
      ? `<h2>Create an account</h2><button type="button" class="gbtn" data-auth="google">${G}Continue with Google</button><div class="or"><span>or</span></div>${prof}
         <label for="a-email">Email</label><input id="a-email" type="email" autocomplete="email" required>
         <label for="a-pass">Password</label><input id="a-pass" type="password" minlength="6" autocomplete="new-password" required>
         <div class="row"><button type="button" data-auth="signin">I have an account</button><span style="flex:1"></span><button type="submit">Create account</button></div>`
      : `<h2>Sign in</h2><button type="button" class="gbtn" data-auth="google">${G}Continue with Google</button><div class="or"><span>or</span></div>
         <label for="a-email">Email</label><input id="a-email" type="email" autocomplete="email" required>
         <label for="a-pass">Password</label><input id="a-pass" type="password" autocomplete="current-password" required>
         <div class="row"><button type="button" data-auth="reset">Forgot password?</button><span style="flex:1"></span><button type="submit">Sign in</button></div>
         <p class="swap">New here? <button type="button" data-auth="create">Create an account</button></p>`;
    dlg.innerHTML = `<form id="authf" class="authf" data-mode="${mode}"><button type="button" class="ax" data-act="close" aria-label="Close">${ico(I.x)}</button>${body}<p id="autherr" class="aerr" hidden></p></form>`;
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('input')?.focus();
  }

  async function createProfile(user, name, handle) {
    handle = handle.trim().toLowerCase();
    if (!/^[a-z0-9_]{2,20}$/.test(handle) || ['you', 'home', 'admin'].includes(handle)) throw { message: 'Usernames are 2–20 letters, numbers or _.' };
    if (handle in DEMO_LOOK) throw { message: 'That username is taken.' };
    const taken = await getDoc(doc(db, 'usernames', handle));
    if (taken.exists() && taken.data().uid != user.uid) throw { message: 'That username is taken.' };
    const colors = ['#e0684b', '#4f7fe0', '#2f9a6f', '#b45cc6', '#d29a2c', '#d94f80', '#3aa3bb', '#7a6ee0'];
    const b = writeBatch(db);
    b.set(doc(db, 'users', user.uid), { uid: user.uid, handle, name: name.trim().slice(0, 40),
      photo: user.photoURL || null, color: colors[hash(user.uid) % colors.length], at: Date.now() });
    b.set(doc(db, 'usernames', handle), { uid: user.uid });
    await b.commit();
  }

  dlg.addEventListener('click', async e => {
    const a = e.target.closest('[data-auth]'); if (!a) return;
    const k = a.dataset.auth; err('');
    if (k == 'signin' || k == 'create') return openAuth(k);
    if (k == 'signout') { await signOut(auth); dlg.close(); return; }
    if (k == 'reset') {
      const em = $('#a-email').value.trim(); if (!em) return err('Type your email first.');
      try { await sendPasswordResetEmail(auth, em); err('Check your email for a reset link.'); } catch (x) { err(msg(x)); }
      return;
    }
    if (k == 'google') {
      try { await signInWithPopup(auth, new GoogleAuthProvider()); dlg.close(); }
      catch (x) { if (x.code == 'auth/popup-blocked') return signInWithRedirect(auth, new GoogleAuthProvider()); err(msg(x)); }
    }
  });

  document.addEventListener('submit', async e => {
    if (e.target.id != 'authf') return;
    e.preventDefault(); e.stopImmediatePropagation(); err('');
    const mode = e.target.dataset.mode, btn = e.target.querySelector('[type=submit]');
    const v = id => ($('#' + id)?.value || '').trim();
    btn.disabled = true;
    try {
      if (mode == 'signin') {
        await signInWithEmailAndPassword(auth, v('a-email'), $('#a-pass').value);
        dlg.close();
      } else if (mode == 'create') {
        creating = true;
        let user;
        try {
          ({ user } = await createUserWithEmailAndPassword(auth, v('a-email'), $('#a-pass').value));
          const vals = [v('a-name'), v('a-handle')];
          try { await createProfile(user, ...vals); }
          catch (x) { openAuth('profile'); $('#a-name').value = vals[0]; $('#a-handle').value = vals[1]; return err(msg(x)); }
        } finally { creating = false; }
        dlg.close(); start(user, true);
      } else if (mode == 'profile') {
        await createProfile(auth.currentUser, v('a-name'), v('a-handle'));
        dlg.close(); start(auth.currentUser, true);
      }
    } catch (x) { err(msg(x)); }
    finally { btn.disabled = false; }
  }, true);

  window.cloudAuth = {
    open: openAuth,
    signout: async () => { await signOut(auth); localStorage.removeItem(SIGNED_FLAG); location.hash = ''; location.reload(); }
  };
  })();

  // Signed in before (or mid sign-in, e.g. back from Google): start now. Otherwise
  // the Sign in button loads the SDK on first use.
  if (localStorage.getItem(SIGNED_FLAG) || sessionStorage.getItem(PENDING)) boot();
  else {
    ready();
    window.cloudAuth = {
      open: m => { sessionStorage.setItem(PENDING, '1'); boot().then(() => window.cloudAuth.open(m)); },
      signout: () => {}
    };
  }
}

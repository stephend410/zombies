globalThis.Z_ACCT = 0;
// ZOMBIES: the player's account. A username, a password, a name friends see, experience and levels. No email, no Google, nothing else.
// The password never leaves this device as it was typed: it is scrambled here first (PBKDF2, 600,000 rounds), and scrambled again with its own salt on the server.
const Acc = {
  // put.mjs with ACCT=0 closes log in: no account pages, and your level is the one this device has kept
  open: globalThis.Z_ACCT !== 0, KEY: 'zombies_acct', base: String(globalThis.FAVELA_LOBBY || (globalThis.location ? location.origin : '')).replace(/^ws/, 'http'), me: null, tok: '', off: 0, on: [], fetch: (...a) => fetch(...a),
  load() { try { const d = JSON.parse(localStorage.getItem(this.KEY) || 'null'); this.me = this.open && d && d.tok && d.me && typeof d.me.u === 'string' ? d.me : null; this.tok = this.me ? d.tok : ''; } catch (e) { this.me = null; this.tok = ''; } return this.me; },
  keep() { try { if (this.me && this.tok) localStorage.setItem(this.KEY, JSON.stringify({ tok: this.tok, me: this.me })); else localStorage.removeItem(this.KEY); } catch (e) { } for (const f of this.on) try { f(); } catch (e) { } },
  take(r) { if (r.tok) this.tok = r.tok; if (r.me) this.me = r.me; this.keep(); return r; },
  // without an account your experience lives on this device (prog.js). With one it is the server's number that counts
  xp() { return this.me ? this.me.xp | 0 : typeof Prog !== 'undefined' ? Prog.d.xp : 0; }, lv() { return LEVELS.levelOf(this.xp()); }, tiers() { return LEVELS.tiers(this.lv().n); }, gold() { return this.lv().n >= LEVELS.MAX; },
  clean: s => String(s || '').trim().toLowerCase(),
  badUser: u => u.length < 3 ? 'Usernames need at least 3 letters or numbers' : u.length > 16 ? 'Usernames can be 16 long at most' : /^[a-z0-9_]+$/.test(u) ? '' : 'Only letters, numbers and _ in a username',
  EASY: ['password', 'passwort', '123456', '1234567', '12345678', '123456789', 'qwerty', 'qwerty123', '111111', '000000', 'abc123', 'zombies', 'letmein', 'iloveyou', 'password1'],
  badPass: (p, u) => p.length < 6 ? 'Passwords need at least 6 characters' : p.length > 100 ? 'That password is too long' : Acc.EASY.includes(p.toLowerCase()) || p.toLowerCase() === u ? 'That one is too easy to guess' : '',
  async scramble(u, p) { const C = crypto.subtle, e = new TextEncoder(), k = await C.importKey('raw', e.encode(p.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('zombies-v2|' + u), iterations: 600000 }, k, 256)); return Array.from(b, v => v.toString(16).padStart(2, '0')).join(''); },
  WHY: { taken: 'Somebody already has that username', no: 'That username and password don\u2019t match', code: 'That username and reset code don\u2019t match', slow: 'Too many tries. Wait a few minutes and try again', many: 'Too many new accounts from here today. Try again tomorrow', out: 'You were logged out. Log in again', name: 'Pick a name with at least one letter', net: 'Can\u2019t reach the game server. Check your internet', bad: 'That didn\u2019t work. Try again' },
  async call(path, body, auth) { // answers {ok:1, ...} or {ok:0, why, say}
    let r; try { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); r = await this.fetch(this.base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(auth && this.tok ? { Authorization: 'Bearer ' + this.tok } : {}) }, body: JSON.stringify(body || {}), signal: c.signal, keepalive: true, credentials: 'omit', cache: 'no-store' }); clearTimeout(t); } catch (e) { this.off = Date.now(); return { ok: 0, why: 'net', say: this.WHY.net }; }
    let d = null; try { d = await r.json(); } catch (e) { } if (r.ok && d && d.ok) { this.off = 0; return d; } const why = d && d.why || 'bad'; if (why === 'out' && auth) { this.me = null; this.tok = ''; this.keep(); } return { ok: 0, why, say: this.WHY[why] || this.WHY.bad };
  },
  async join(u, p, name) { u = this.clean(u); const b = this.badUser(u) || this.badPass(p, u); if (b) return { ok: 0, say: b }; const r = await this.call('/acct/new', { u, p: await this.scramble(u, p), n: name || u }); return r.ok ? this.take(r) : r; },
  async enter(u, p) { u = this.clean(u); if (this.badUser(u) || !p) return { ok: 0, say: 'Type your username and your password' }; const r = await this.call('/acct/in', { u, p: await this.scramble(u, p) }); return r.ok ? this.take(r) : r; },
  async reset(u, code, p) { u = this.clean(u); const b = this.badUser(u) || (!String(code).trim() ? 'Type your reset code' : '') || this.badPass(p, u); if (b) return { ok: 0, say: b }; const r = await this.call('/acct/reset', { u, code: String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''), p: await this.scramble(u, p) }); return r.ok ? this.take(r) : r; },
  async rename(n) { const r = await this.call('/acct/name', { n }, 1); return r.ok ? this.take(r) : r; },
  async wipe(p) { const u = this.me && this.me.u; if (!u) return { ok: 0, say: '' }; const r = await this.call('/acct/delete', { p: await this.scramble(u, p) }, 1); if (r.ok) { this.me = null; this.tok = ''; this.keep(); } return r; },
  async out() { if (this.tok) this.call('/acct/out', {}, 1); this.me = null; this.tok = ''; this.keep(); },
  async fresh() { if (!this.tok) return null; const r = await this.call('/acct/me', {}, 1); if (r.ok) this.take(r); return r; },
};
Acc.load(); globalThis.Acc = Acc;

function pop(s){modal.innerHTML=s;if(!modal.open)modal.showModal()}
function lesson(){
 pop(`<div class="learn"><b>第1面　遊び方</b><h2>竹を回してみよう</h2>
 <p>竹をタップすると、右に90度回ります。<br>下の練習用の竹を縦にしてみよう。</p>
 <div class="practice"><span>源泉</span><button aria-label="練習用の竹を回す" onclick="practiceTurn(this)"><i></i></button><span>湯船</span></div>
 <p id="learnText" aria-live="polite">真ん中の竹をタップ！</p>
 <button class="primary" id="continueLesson" hidden onclick="lessonHeat()">次へ</button>
 <button class="skip" onclick="modal.close()">練習をスキップ</button></div>`)
}
function practiceTurn(btn){
 if(btn.disabled)return
 btn.disabled=true
 btn.parentNode.classList.add('connected')
 spa.sound('turn')
 $('#learnText').textContent='つながった！ 金色の流れがお湯の通り道です。'
 $('#continueLesson').hidden=false
}
function lessonHeat(){
 pop(`<div class="learn"><b>第1面　湯加減のコツ</b><h2>緑の竹で42℃に</h2>
 <div class="degrees"><div>100℃<small>源泉</small></div>→<div>71℃<small>緑の竹を1本</small></div>→<div>42℃<small>2本とも通過</small></div></div>
 <p>第1面の緑の竹は2本。どちらから通ってもかまいません。お湯が通るとチェックが付きます。</p>
 <p>両方に通して、<strong>42℃のお湯を下の湯船に届けたらクリア！</strong></p>
 <button class="primary" onclick="modal.close()">第1面を始める</button>
 <button class="skip" onclick="lesson()">もう一度練習する</button></div>`)
}

function help(){pop('<h2>湯めぐりの遊び方</h2><p>上の源泉から下のひょうたん風呂まで、竹をタップして時計回りに回そう。</p><p>緑の竹はお湯を冷まします。お湯が通った竹にチェックが付きます。順番は自由です。</p><p>第1面では、緑の竹を1本通ると71℃、2本とも通ると42℃。42℃のお湯が下の湯船に届けばクリアです。</p><p>別府・鉄輪のひょうたん温泉では、竹を使った「湯雨竹®（ゆめたけ）」で源泉を冷ましています。温度はゲーム上の設定です。</p><button onclick="lesson()">第1面の練習をする</button><button class="primary" onclick="modal.close()">遊ぶ</button>')}
function picker(page=Math.floor((n-1)/20)){
 let s=page*20+1
 pop('<h2>ステージ選択</h2><div>クリア '+Object.keys(save).filter(x=>+x).length+' / 1000</div><div id="list">'+Array.from({length:20},(_,j)=>'<button class="'+(n==s+j?'now':save[s+j]?'done':'')+'" onclick="start('+(s+j)+')">'+(s+j)+'</button>').join('')+'</div><div class="row"><button onclick="picker('+(page+49)%50+')">◀</button>'+(page+1)+' / 50<button onclick="picker('+(page+1)%50+')">▶</button></div><form onsubmit="event.preventDefault();start(+this.k.value)"><div class="row"><input name="k" type="number" aria-label="ステージ番号" required min="1" max="1000" value="'+n+'"><button>この湯へ</button><button type="button" onclick="modal.close()">閉じる</button></div></form>')
}
function result(){$('#next').textContent='次の湯へ　▶　最短 '+save[n]+'手';$('main').classList.add('clear');$('#tip').textContent=['別府・鉄輪の名物「瀧湯」は、肩や背中に浴びる打たせ湯','湯雨竹（ゆめたけ）は水で薄めず源泉を冷ます竹の装置','ひょうたん温泉の砂湯は、温泉の蒸気で砂を温めます'][(n-1)%3];$('#say').textContent='ふぅ、いい湯やなぁ〜';$('#say').className='visible'}

/* ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 * GameBull hooks. vite.gamebull.config.ts inserts this file into their interface.js right before their start-up
 * statement (`start(save.last||1);requestAnimationFrame(frame)`, their last line), so the wrappers below are in place
 * when it runs. Their scripts are classic scripts: their functions (start, update, turn, undo, hint, picker, result)
 * are globals, and every caller (their inline onclick="start(...)", their canvas tap, their own code) looks the name up
 * when it runs, so wrapping one here is seen everywhere (playbook section 22). Their files are never edited.
 *
 * Stage Mode (gb/hy-host.js = the API). Their game: 1000 stages (their seeds), any of them open in their picker, no
 * lives, no timer, no way to fail. GameBull:
 *  - every way into a stage asks GameBull first (POST /play/plays: 1 Life for the next stage; a cleared stage is free
 *    or refused, as the admin set it): the GameBull start card, a stage in their picker or its number box, their
 *    次の湯へ, GameBull's もう一度挑戦する; their やり直す inside a running attempt is free (the attempt goes on: their
 *    一手戻す is unlimited, so a paid reset would mean nothing); a start that costs a Life from their やり直す or a tap
 *    on a stopped board asks first (the start card);
 *  - stages in order: in their picker stages after GameBull's next stage are locked, its count is GameBull's;
 *  - their clear (42℃ water in the bath, their update()) is reported with POST /play/stage-clears; their 次の湯へ shows
 *    once GameBull has it, a failed report offers a resend;
 *  - an attempt ends in a clear or at GameBull's time per attempt (shown in the last 10 minutes);
 *  - coming back: the running attempt and its turns are kept (gb/hy-host.js), so their board comes back as it was.
 * Their tutorial, help, undo, hint, records (最短 N手, hyotanV1) and sound (their ♪ panel, onsenAudio2) are theirs.
 * ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  const gb = window.HYGB;
  const env = window.HY_GB || {};
  const log = (...a) => console.log('[HY-GB]', ...a);
  const TOTAL = seeds.length; // 1000 (checked at build time)
  const one = (s) => document.querySelector(s);
  const pad = (k) => String(k).padStart(2, '0'); // their bar's 第 NN 湯
  log(`Build v${env.build} (${env.gameId}, API ${env.apiBase}).`);

  /* ── GameBull's styles, after theirs. GameBull messages use their own dialog look (their dialog / .primary / .row
   * rules); every GameBull class starts with hysm- (trap W10). ── */
  {
    const css = document.createElement('style');
    css.id = 'hysm-style';
    css.textContent = `
html,body{overscroll-behavior:none}
body{-webkit-touch-callout:none}
.bar .hysm-lives{white-space:nowrap;flex-shrink:0}
.hysm-time{position:absolute;right:2cqw;top:11cqw;z-index:3;background:#422310de;color:#fff6d4;border:1px solid #efcd8f;border-radius:5cqw;
  font-size:3.1cqw;line-height:1.25;padding:1.1cqw 2.6cqw;box-shadow:0 .35cqw #582707;pointer-events:none;font-variant-numeric:tabular-nums;white-space:nowrap}
.hysm-time.hysm-low{color:#ffb4a8;border-color:#ff8f80}
.hysm-time[hidden]{display:none}
#hysm-status{display:none;width:60cqw}
#hysm-status:disabled{cursor:default;filter:none;transform:none}
main.clear.hysm-report #next{display:none}
main.clear.hysm-report #hysm-status{display:flex}
.hysm-rec{position:absolute;left:2.5cqw;bottom:1.6cqw;z-index:2;pointer-events:none;max-width:var(--hysm-rec-w,60cqw);background:#ffe6b4;border:.45cqw solid #82491d;
  box-shadow:0 .6cqw #56361f,inset 0 0 0 .45cqw #fff6d8;border-radius:1cqw;padding:.8cqw 1.8cqw;font:700 2.75cqw/1.4 'Yu Gothic UI',sans-serif;color:#54321d;text-align:left}
.hysm-rec span{display:block}
.hysm-rec span:first-child{color:#285234}
.hysm-rec.hysm-warn span:first-child{color:#a53612}
.hysm-rec[hidden]{display:none}
dialog.hysm-dialog p{white-space:pre-line}
dialog.hysm-dialog .hysm-lives-note{font-size:14px;color:#8a451f;letter-spacing:.06em}
dialog.hysm-dialog img{display:block;max-width:100%;max-height:26svh;margin:8px auto;border-radius:10px}
dialog.hysm-wait{background:transparent;border:0;box-shadow:none;padding:0;width:auto;overflow:visible}
dialog.hysm-wait::backdrop{background:transparent}
dialog.hysm-wait.hysm-dim::backdrop{background:#27160533}
.hysm-wait-text{padding:12px 22px;border-radius:14px;background:#fff4dc;border:4px double #98632e;color:#54321d;font-weight:900;font-size:14px}
#list button.hysm-locked{opacity:.35;filter:grayscale(.7);cursor:not-allowed}
#list button .hysm-done{font-size:10px;margin-left:1px;color:#2e6b3f}
.hysm-line{margin:6px 0 0;font-size:13px;line-height:1.5;color:#285234}
.hysm-line[hidden]{display:none}
`;
    document.head.appendChild(css);
  }

  /* ── no zoom (trap W7; the viewport seam covers the rest). Their dialogs keep their own touch scroll. ── */
  {
    const stop = (e) => { if (e.cancelable) e.preventDefault(); };
    for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, stop, { passive: false });
    document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) stop(e); }, { passive: false });
    document.addEventListener('wheel', (e) => { if (e.ctrlKey) stop(e); }, { passive: false });
    document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) stop(e); });
    document.documentElement.style.touchAction = 'manipulation';
  }

  /* ── GameBull messages: one <dialog> of our own, styled by their dialog rules (their double border, their buttons) ── */
  const dlg = document.createElement('dialog');
  dlg.className = 'hysm-dialog';
  dlg.setAttribute('aria-live', 'assertive');
  document.body.appendChild(dlg);
  let dlgCancel = null;
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (dlg.classList.contains('hysm-wait')) return;
    const run = dlgCancel;
    closeDlg();
    if (run) run();
  });
  const para = (t, cls) => { const p = document.createElement('p'); p.textContent = t; if (cls) p.className = cls; return p; };
  function closeDlg() { busyClear(); dlgCancel = null; dlg.className = 'hysm-dialog'; dlg.replaceChildren(); if (dlg.open) dlg.close(); }
  // buttons: [{label, primary, run}]; Esc closes the card (a lone button's action runs, as its OK would).
  function showDlg(nodes, buttons) {
    busyClear();
    dlg.className = 'hysm-dialog';
    dlg.replaceChildren(...nodes);
    dlgCancel = null;
    for (const b of buttons) {
      const el = document.createElement('button');
      el.type = 'button';
      if (b.primary) el.className = 'primary';
      el.textContent = b.label;
      el.addEventListener('click', () => { closeDlg(); if (b.run) b.run(); });
      dlg.appendChild(el);
      if (buttons.length === 1) dlgCancel = b.run || null;
    }
    if (!dlg.open) { try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); } }
  }
  // While a GameBull call runs: taps are held at once (a modal with a clear backdrop), a line shows after 400 ms.
  let busy = false, busyTimer = 0;
  function busyOn() {
    busy = true;
    dlg.className = 'hysm-dialog hysm-wait';
    dlg.replaceChildren();
    dlgCancel = null;
    if (!dlg.open) { try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); } }
    clearTimeout(busyTimer);
    busyTimer = setTimeout(() => {
      if (!dlg.classList.contains('hysm-wait')) return;
      const t = document.createElement('div');
      t.className = 'hysm-wait-text';
      t.textContent = 'GameBullに接続しています…';
      dlg.classList.add('hysm-dim');
      dlg.replaceChildren(t);
    }, 400);
  }
  function busyClear() { busy = false; clearTimeout(busyTimer); }
  function busyOff() { const was = dlg.classList.contains('hysm-wait'); busyClear(); if (was) closeDlg(); }
  function closeToApp(to) {
    if (window.parent === window) return false;
    const m = { type: 'gamebull:close' };
    if (to) m.to = to;
    window.parent.postMessage(m, location.origin); // the loading page relays it to the app (trap W18)
    log('gamebull:close sent to the loading page' + (to ? ' (to ' + to + ')' : '') + '.');
    return true;
  }
  const fmt = (ms) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ── GameBull's progress ── */
  const sm = () => gb.context && gb.context.stageMode;
  const nextStage = () => { const m = sm(); return m ? (m.nextStage === null ? null : m.nextStage) : null; };
  const highest = () => { const m = sm(); return m ? Math.max(0, Math.min(m.highestCleared, TOTAL)) : 0; };
  // What a start of stage k costs, in the words of the other Stage Mode ports.
  function costText(k) {
    switch (gb.kindFor(k)) {
      case 'running': return '挑戦中・ライフは使いません';
      case 'replay': return 'クリア済み・ライフは使いません';
      case 'refused': return 'クリア済み';
      case 'paid': return 'ライフを1つ使います（残り ' + gb.lives + '）';
      default: return '';
    }
  }

  /* ── Lives: one more cell in their bar (their bar's own look: 「ライフ n」 next to their 第 N 湯 / 今 N℃ / … / N 手) ── */
  const livesCell = document.createElement('span');
  livesCell.className = 'hysm-lives';
  livesCell.setAttribute('role', 'status');
  one('.bar').appendChild(livesCell);
  function showLives() {
    const ok = !!sm();
    livesCell.replaceChildren(document.createTextNode('ライフ '), Object.assign(document.createElement('b'), { textContent: ok ? gb.lives : '–' }));
    livesCell.setAttribute('aria-label', 'GameBullライフ ' + (ok ? gb.lives : '不明'));
  }
  showLives();

  /* ── the attempt on their board ── */
  let booted = false;      // GameBull has answered the start-up /context (or refused it)
  let bootError = null;    // the start-up refusal (Game Start launch, no launch data, network), shown again on a tap
  let cur = null;          // the attempt whose board is on screen (their stage n)
  let clear = null;        // { attempt, state: sending | ok | replay | late | final | failed, promise }
  let inside = false;      // our own call into their start()
  let restoring = false;
  const theirStart = start, theirUpdate = update, theirTurn = turn, theirUndo = undo, theirHint = hint, theirPicker = picker, theirResult = result;
  // The attempt of the board on screen, while it can still be played (not cleared, time left).
  function boardAttempt() {
    if (!cur || cur.stage !== n) return null;
    const a = gb.attemptFor(n);
    return a && a.attemptId === cur.attemptId ? a : null;
  }
  const parked = () => !won && !boardAttempt();
  function callTheirStart(k, lesson) { inside = true; try { theirStart(k, lesson); } finally { inside = false; } }
  // Their board for an attempt: a fresh board (their start; lesson = their own showLesson), or, coming back to it,
  // their board with the attempt's turns played again through their own turn() (silent: their sounds are for taps).
  function openBoard(a, restore, lesson) {
    const moves = restore && Array.isArray(a.moves) ? a.moves.slice() : [];
    cur = a;
    clear = null;
    if (!moves.length) { callTheirStart(a.stage, lesson); gb.saveMoves(a.attemptId, []); return; }
    callTheirStart(a.stage, false);
    const sound = spa.sound, flowChange = spa.flowChange;
    restoring = true;
    spa.sound = () => {}; spa.flowChange = () => {};
    try { for (const i of moves) theirTurn(i); } finally { spa.sound = sound; spa.flowChange = flowChange; restoring = false; }
    gb.saveMoves(a.attemptId, historyStack.map((h) => h[0]));
    log(`Stage ${a.stage}: their board as it was (${moves.length} turns played again, ${lit}/${green.length} green bamboo, ${heat}℃).`);
    if (won) onWon();
  }
  // Their board of stage k with nothing started (under the start card, after the time limit): taps ask first.
  function showParked(k) { cur = null; clear = null; callTheirStart(k, false); }

  /* ── starts: every way into a stage asks GameBull first ── */
  start = function (k, showLesson = true) {
    // Their start-up statement runs before GameBull has answered: their board is drawn under the loading page (their
    // tutorial waits for the GameBull start), nothing is started.
    if (inside || !booted) { callTheirStart(k, inside ? showLesson : false); return; }
    // Their やり直す is start(n,false); every other caller of theirs starts another stage or opens one.
    request(+k, showLesson !== false, { reset: showLesson === false && +k === n });
  };
  function refusal(e, k) {
    const buttons = [{ label: 'OK', primary: true }];
    if (['play.no_lives', 'stage.daily_limit_reached', 'stage_mode_required', 'launch_required', 'play.session_token_invalid', 'guest.session_invalid', 'play.session_token_expired'].includes(e.code) && gb.embedded)
      buttons.push({ label: 'GameBullに戻る', run: () => closeToApp() });
    if (!modal.open && sm()) buttons.push({ label: 'ステージ選択', run: () => picker() });
    showDlg([para(e.message)], buttons);
    log(`Stage ${k} not started: ${e.code || e.message}.`);
  }
  async function request(k, showLesson, opts = {}) {
    if (busy) return;
    if (!sm()) { notReady(); return; }
    if (!Number.isInteger(k) || k < 1 || k > TOTAL) { showDlg([para('1から' + TOTAL + 'までの湯を選んでください。')], [{ label: 'OK', primary: true }]); return; }
    if (clear && clear.state === 'failed') { clearFailed(clear.attempt); return; }
    // A start that costs a Life from their やり直す (or a tap on a stopped board) asks first.
    if (opts.reset && !opts.confirmed && gb.kindFor(k) === 'paid' && !clearPending()) { startCard(k, false); return; }
    busyOn();
    let a;
    try {
      if (clear && clear.promise) await clear.promise; // their next start waits for the clear report
      if (clear && clear.state === 'failed') { busyOff(); clearFailed(clear.attempt); return; }
      a = await gb.begin(k);
    } catch (e) {
      busyOff();
      refusal(e, k);
      sync();
      return;
    }
    busyOff();
    // Their やり直す inside the attempt on screen: their fresh board, same attempt. Any other way back to a running
    // attempt (another stage played in between, a reload): their board as it was.
    const same = cur && cur.attemptId === a.attemptId && n === k && !won;
    openBoard(a, !same, showLesson);
    log(`Stage ${k}: their board ${same ? 'from the start (やり直す, same attempt, no Life)' : 'opened'} (attempt ${a.attemptId}, ${a.kind}).`);
    sync();
  }
  const clearPending = () => !!(clear && (clear.state === 'sending' || clear.state === 'failed'));
  function notReady() {
    if (bootError) showStartupError(bootError);
    else showDlg([para('GameBullに接続しています。少しお待ちください。')], [{ label: 'OK', primary: true }]);
  }

  // The GameBull start card over their board (their page has no title screen: it opens on a board).
  // lesson: their showLesson for the start this card makes (their やり直す never shows their tutorial).
  function startCard(k, lesson = true) {
    const m = sm();
    if (!m) { notReady(); return; }
    const h = document.createElement('h2');
    const kind = gb.kindFor(k), nx = nextStage();
    const nodes = [h], buttons = [];
    const lifeLine = para('GameBull ライフ ' + gb.lives, 'hysm-lives-note');
    if (nx === null && kind !== 'running') {
      h.textContent = '全' + TOTAL + '湯クリア';
      nodes.push(para('全' + TOTAL + '湯をクリアしました。おめでとうございます！'));
      if (m.freeReplays) nodes.push(para('クリア済みの湯は、ステージ選択からライフを使わずに遊べます。'));
      buttons.push({ label: 'ステージ選択', primary: true, run: () => picker() }, { label: '閉じる' });
    } else if (kind === 'running') {
      h.textContent = '第 ' + pad(k) + ' 湯';
      nodes.push(para('挑戦中の湯です。ライフは使いません。'));
      // the board on screen is this attempt already (coming back): the card just closes (if its time ran out meanwhile,
      // the time limit shows next); else their board as it was, and a start that would now cost a Life asks first
      buttons.push({ label: '続ける', primary: true, run: () => { if (!(cur && cur.stage === k && n === k)) request(k, false, { reset: true }); } }, { label: 'ステージ選択', run: () => picker() });
    } else if (kind === 'paid') {
      h.textContent = '第 ' + pad(k) + ' 湯';
      nodes.push(para('この湯に挑戦すると、ライフを1つ使います。'), lifeLine);
      buttons.push({ label: 'この湯へ', primary: true, run: () => request(k, lesson, { confirmed: true }) }, { label: 'ステージ選択', run: () => picker() });
    } else if (kind === 'replay') {
      h.textContent = '第 ' + pad(k) + ' 湯';
      nodes.push(para('クリア済みの湯です。ライフを使わずに遊べます。'));
      buttons.push({ label: 'この湯へ', primary: true, run: () => request(k, lesson) }, { label: 'ステージ選択', run: () => picker() });
    } else {
      h.textContent = '第 ' + pad(k) + ' 湯';
      nodes.push(para(kind === 'refused' ? 'クリア済みの湯は、GameBullのステージモードでは遊べません。続きの第 ' + pad(nx) + ' 湯へ進んでください。'
        : 'この湯はまだ遊べません。前の湯をクリアすると遊べるようになります。'));
      buttons.push({ label: '第 ' + pad(nx) + ' 湯へ', primary: true, run: () => { showParked(nx); startCard(nx); } }, { label: 'ステージ選択', run: () => picker() });
    }
    showDlg(nodes, buttons);
  }
  // A tap on a board with no running attempt (before the start, after the time limit): the start card.
  turn = function (i) {
    if (restoring) return theirTurn(i);
    if (!won && parked()) { if (booted) (sm() ? startCard(n) : notReady()); return; }
    return theirTurn(i);
  };
  undo = function () {
    if (!won && parked()) { if (booted) (sm() ? startCard(n) : notReady()); return; }
    return theirUndo();
  };
  hint = function () {
    if (!won && parked()) { if (booted) (sm() ? startCard(n) : notReady()); return; }
    return theirHint();
  };

  /* ── their picker = GameBull's stage list: stages after GameBull's next stage locked, GameBull's clear count, what a
   * start costs. Their buttons, paging and number box stay theirs (their number box is answered by GameBull). ── */
  picker = function (page) {
    const r = theirPicker(page);
    decoratePicker();
    return r;
  };
  function decoratePicker() {
    const m = sm();
    if (!m || !modal.open) return;
    const list = modal.querySelector('#list');
    if (!list) return;
    const nx = nextStage(), h = highest();
    for (const b of list.querySelectorAll('button')) {
      const id = parseInt(b.textContent, 10);
      if (nx !== null && id > nx) { b.disabled = true; b.classList.add('hysm-locked'); b.setAttribute('aria-label', `第${id}湯（未開放）`); }
      else if (id <= h && !save[id] && !b.querySelector('.hysm-done')) {
        // cleared on GameBull (another device or browser): their green is this browser's record, so a tick instead
        const t = document.createElement('small'); t.className = 'hysm-done'; t.textContent = '✓'; b.append(t);
      }
    }
    // Their 「クリア N / 1000」 counts GameBull's progress (their per-stage records stay theirs).
    const count = modal.querySelector('h2 + div');
    if (count && /^クリア \d+ \/ 1000$/.test(count.textContent)) count.textContent = 'クリア ' + h + ' / ' + TOTAL;
    let line = modal.querySelector('#hysm-pick-line');
    if (!line) { line = document.createElement('div'); line.id = 'hysm-pick-line'; line.className = 'hysm-line'; line.setAttribute('role', 'status'); list.before(line); }
    line.textContent = nx === null ? '全' + TOTAL + '湯クリア済みです' + (m.freeReplays ? '（クリア済みの湯はライフを使いません）' : '')
      : gb.kindFor(nx) === 'running' ? `第 ${nx} 湯は挑戦中です（ライフは使いません）`
      : `第 ${nx} 湯に挑戦するとライフを1つ使います（残り ${gb.lives}）`;
  }

  /* ── their clear (their update(): 42℃ water in the bath) → POST /play/stage-clears; their 次の湯へ once GameBull has it ── */
  update = function () {
    const was = won;
    theirUpdate.apply(this, arguments);
    const a = boardAttempt();
    if (a && !restoring && !won) gb.saveMoves(a.attemptId, historyStack.map((h) => h[0]));
    if (!was && won && !restoring) onWon();
  };
  function onWon() {
    const a = boardAttempt();
    log(`Stage ${n}: their clear (42℃ in the bath, ${historyStack.length} turns, their best ${save[n]}).`);
    if (!a) { clear = { attempt: null, state: 'final', line: 'この湯はGameBullの挑戦として記録できませんでした。' }; decorate(); return; }
    sendClear(a);
  }
  // Their status at the clear: our button in their footer takes their 次の湯へ's place while the report is not through.
  const statusBtn = document.createElement('button');
  statusBtn.id = 'hysm-status';
  statusBtn.type = 'button';
  one('footer').appendChild(statusBtn);
  statusBtn.addEventListener('click', () => {
    if (!clear) return;
    if (clear.state === 'failed') sendClear(clear.attempt);
    else if (clear.state === 'late' || clear.state === 'final') request(n, false, { confirmed: true });
  });
  // The GameBull line on their bath (their tag's look), under their bathers: the record, and what 次の湯へ costs.
  const rec = document.createElement('div');
  rec.className = 'hysm-rec';
  rec.hidden = true;
  rec.setAttribute('role', 'status');
  one('.art.bath').appendChild(rec);
  const theirTag = one('.art.bath .tag');
  function decorate() {
    const main = one('main'), c = clear;
    const report = !!c && c.state !== 'ok' && c.state !== 'replay';
    main.classList.toggle('hysm-report', report);
    if (c) {
      statusBtn.disabled = c.state === 'sending';
      statusBtn.className = c.state === 'sending' ? '' : 'primary';
      statusBtn.textContent = c.state === 'sending' ? 'GameBullに記録しています…' : c.state === 'failed' ? 'クリア記録を再送信' : 'もう一度挑戦する';
    }
    const show = !!c && main.classList.contains('clear') && c.state !== 'sending';
    rec.hidden = !show;
    if (!show) return;
    const next = n % TOTAL + 1; // their 次の湯へ: start(n%1000+1)
    const lines = c.state === 'ok' ? [c.line, '次の湯へ：' + costText(next)]
      : c.state === 'replay' ? [c.line, '次の湯へ：' + costText(next)]
      : c.state === 'failed' ? [c.line]
      : [c.line, 'もう一度挑戦すると、ライフを1つ使います（残り ' + gb.lives + '）'];
    rec.replaceChildren(...lines.filter(Boolean).map((t) => Object.assign(document.createElement('span'), { textContent: t })));
    rec.classList.toggle('hysm-warn', c.state !== 'ok' && c.state !== 'replay');
    // never under their ひょうたん風呂 tag
    const bath = one('.art.bath').getBoundingClientRect(), tag = theirTag.getBoundingClientRect(), cq = bath.width / 100;
    one('main').style.setProperty('--hysm-rec-w', Math.max(30, (tag.left - bath.left) / cq - 4.5).toFixed(2) + 'cqw');
  }
  function sendClear(a) {
    const r = { attempt: a, state: 'sending', line: '', promise: null };
    clear = r;
    decorate();
    r.promise = (async () => {
      const res = await gb.completeStage(a.attemptId);
      r.promise = null;
      if (res.ok) {
        const d = res.result;
        if (d.status === 'CLEARED' || d.status === 'ALREADY_CLEARED') { r.state = 'ok'; r.line = 'GameBullに記録しました（' + d.highestCleared + ' / ' + TOTAL + '）'; }
        else if (d.status === 'REPLAY') { r.state = 'replay'; r.line = '再挑戦のクリア（GameBullの記録は変わりません）'; }
        else {
          r.state = 'late';
          r.line = '制限時間切れのため記録されませんでした';
          if (clear === r) showDlg([para('制限時間切れのため、このクリアは記録されませんでした。\nもう一度挑戦すると、ライフを1つ使います。')], [
            { label: 'もう一度挑戦する', primary: true, run: () => request(a.stage, false, { confirmed: true }) },
            { label: 'ステージ選択', run: () => picker() }]);
        }
        if (d.reward) showReward(d.reward);
      } else if (res.final) { r.state = 'final'; r.line = res.message; }
      else { r.state = 'failed'; r.line = 'クリア記録を送信できませんでした'; if (clear === r) clearFailed(a, res.message); }
      if (clear === r) { decorate(); sync(); }
    })();
  }
  function clearFailed(a, message) {
    showDlg([para(message || 'クリア記録をGameBullに送信できませんでした。通信を確認して、もう一度お試しください。')], [
      { label: 'クリア記録を再送信', primary: true, run: () => sendClear(a) },
      { label: '閉じる' }]);
  }
  result = function () {
    theirResult.apply(this, arguments);
    decorate();
  };

  /* ── time per attempt (GameBull requires one, at most 59 min; their game has none): shown in the last 10 minutes, in
   * the look of their ♪ chip, under it on their spring picture; at 0 the attempt is over ── */
  const timeChip = document.createElement('b');
  timeChip.className = 'hysm-time';
  timeChip.hidden = true;
  timeChip.setAttribute('role', 'timer');
  const music = one('#music');
  music.parentNode.appendChild(timeChip);
  function timeUp(a) {
    gb.timeUp(a.attemptId);
    timeChip.hidden = true;
    if (modal.open) modal.close();      // their help / picker / sound panel
    log(`Stage ${a.stage}: attempt time limit reached.`);
    showDlg([para('制限時間になりました。\nもう一度挑戦すると、ライフを1つ使います。')], [
      { label: 'もう一度挑戦する', primary: true, run: () => request(a.stage, false, { confirmed: true }) },
      { label: 'ステージ選択', run: () => picker() }]);
    sync();
  }
  function tick() {
    // the board's attempt until it is closed (past its deadline it is no longer live, but not yet told)
    const a = cur && cur.stage === n && !won ? gb.attempt(cur.attemptId) : null;
    const on = !!a && !a.ended && !a.clearBody && !a.result;
    const left = on ? gb.remainingMs(a.attemptId) : Infinity;
    if (on && left <= 0 && !dlg.open) { timeUp(a); return; }
    timeChip.hidden = !(left <= 600000);
    if (!timeChip.hidden) {
      timeChip.textContent = '残り ' + fmt(left);
      timeChip.classList.toggle('hysm-low', left <= 60000);
      timeChip.style.top = 'calc(' + (music.offsetTop + music.offsetHeight) + 'px + 1.4cqw)';
    }
  }
  setInterval(tick, 250);

  /* ── the all-clear voucher (stage 1000): the server's reward in their dialog look ── */
  const safeUrl = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password ? u : null; } catch { return null; } };
  function showReward(reward) {
    log('All-clear reward: ' + reward.status + '.');
    if (reward.status === 'NONE_CONFIGURED') return;
    const text = { ISSUED: 'ギフト券が発行され、GameBullのクーポン一覧に入りました。', ALREADY_CLAIMED: 'この店舗の特典はすでに受け取り済みです。',
      OUT_OF_STOCK: '特典は一時的に在庫切れです。後でGameBullアプリのゲーム画面から受け取れます。' }[reward.status] || '特典の状態はGameBullでご確認ください。';
    const h = document.createElement('h2');
    h.textContent = reward.title || '全湯めぐり達成特典';
    const nodes = [h, para('全' + TOTAL + '湯クリア、おめでとうございます！'), para(text)];
    if (reward.benefit) nodes.push(para(reward.benefit));
    const img = safeUrl(reward.imageUrl);
    if (img) { const im = new Image(); im.alt = reward.title || '全湯めぐり達成特典'; im.referrerPolicy = 'no-referrer'; im.src = img.href; nodes.push(im); }
    const buttons = [];
    const redeem = reward.status === 'ISSUED' && safeUrl(reward.redeemUrl);
    if (redeem) buttons.push({ label: 'GameBullでギフト券を開く', primary: true, run: () => {
      // Inside the app the frame has no allow-popups: close the game and let the app open the coupon. Outside it, the link.
      const m = /^\/coupons\/[^/?#]+$/.exec(redeem.pathname);
      if (gb.embedded && closeToApp(m ? m[0] : undefined)) return;
      const l = document.createElement('a'); l.href = redeem.href; l.target = '_blank'; l.rel = 'noopener noreferrer'; l.click();
    } });
    buttons.push({ label: '閉じる', primary: !redeem });
    if (modal.open) modal.close();
    showDlg(nodes, buttons);
  }

  /* ── sound: theirs. ON by default (their default; also the user's standing rule for these ports), their ♪ panel is
   * the only switch and their own key (onsenAudio2) remembers the choice. Their sound starts on the player's first
   * pointerdown; iPhone counts only pointerup / touchend as a tap for audio, so their own unlock() runs there too, and
   * the audio session plays through the silent switch (traps W1, W2). The GameBull start card is that first tap. ── */
  document.addEventListener('pointerdown', () => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* n/a */ } }, { capture: true, once: true });
  for (const t of ['pointerup', 'touchend']) document.addEventListener(t, (e) => { if (e.isTrusted) spa.unlock(); }, { capture: true });
  log('Sound: their ♪ says 「' + music.textContent + '」 (their default on; their saved choice kept).');

  function sync() {
    showLives();
    decoratePicker();
    if (clear && one('main').classList.contains('clear')) decorate();
  }
  addEventListener('hy-gb:context', sync);

  /* ── start-up: GameBull's progress and their pictures behind the loading page; a launch that cannot play says so ── */
  function showStartupError(e) {
    if (e.code === 'network') { showDlg([para(e.message)], [{ label: 'もう一度', primary: true, run: () => location.reload() }]); return; }
    const buttons = gb.embedded ? [{ label: 'GameBullに戻る', primary: true, run: () => closeToApp() }, { label: '閉じる' }] : [{ label: 'OK', primary: true }];
    showDlg([para(e.message)], buttons);
  }
  {
    const toLoader = (p) => { try { if (window.parent.gbLoaderProgress) window.parent.gbLoaderProgress(p); } catch { /* not in our frame */ } };
    let signalled = false, picturesDone = false, contextDone = false, total = 0, loaded = 0;
    const done = () => {
      if (signalled) return;
      signalled = true;
      toLoader(1);
      try { if (window.parent.gbLoaderDone) window.parent.gbLoaderDone(); } catch { /* not in our frame */ }
    };
    const maybeDone = () => { if (picturesDone && contextDone) done(); };
    setTimeout(done, 20000); // never keep the loading page up on an answer that will not come
    toLoader(0.02);
    // The pictures their CSS paints (spring, cool, garden: about 10 MB), counted for the loading bar.
    const srcs = new Set();
    for (const p of env.pictures || []) srcs.add(new URL(p, location.href).href);
    total = srcs.size;
    const got = () => { loaded++; toLoader(0.05 + 0.9 * loaded / total); if (loaded >= total) { picturesDone = true; maybeDone(); } };
    for (const src of srcs) { const im = new Image(); im.onload = got; im.onerror = () => { log('Picture not loaded: ' + src); got(); }; im.src = src; }
    if (!total) picturesDone = true;
    gb.check()
      .then((c) => {
        booted = true;
        const m = c.stageMode, run = gb.running();
        log(`Progress ${m.highestCleared} / ${TOTAL}, ${gb.lives} Lives, next stage ${m.nextStage === null ? 'none (all cleared)' : m.nextStage}` +
          `${run ? `, attempt running on stage ${run.stage} (${run.moves ? run.moves.length : 0} turns)` : ''}.`);
        if (run) { openBoard(run, true, run.stage === 1); startCard(run.stage); }
        else { const k = m.nextStage === null ? TOTAL : m.nextStage; showParked(k); startCard(k); }
        sync();
        return gb.settlePendingClears().catch(() => { /* sent again before the next start */ });
      })
      .catch((e) => {
        booted = true;
        bootError = e;
        log('Start-up message: ' + e.message);
        showStartupError(e);
      })
      .finally(() => { contextDone = true; maybeDone(); });
  }

  /* ── localhost build only: test handles. Their own rule finds the bamboo to turn (their hint(): the first bamboo of
   * their path not yet as their solution has it); cellAt() gives the screen point of a bamboo for real taps. ── */
  if (env.dev) {
    window.HYDev = {
      wrong: () => { const i = path.find((j) => tiles[j] != solution[j]); return i === undefined ? -1 : i; },
      // the centre of bamboo i on the screen of this page (their canvas mapping in cv.onclick, inverted)
      cellAt(i) {
        const r = cv.getBoundingClientRect(), u = 940 / W, top = (780 - 940 * H / W) / 2;
        return { x: r.left + (30 + (i % W + 0.5) * u) * r.width / 1000, y: r.top + (top + (Math.floor(i / W) + 0.5) * u) * r.height / 780 };
      },
      solve() { let k = 0; for (let i = this.wrong(); i >= 0 && k < 400; i = this.wrong(), k++) turn(i); return k; },
      info() {
        const a = cur && gb.attempt(cur.attemptId);
        return {
          n, W, H, won, moves: historyStack.length, heat, lit, greens: green.length, best: save[n] ?? null, parked: parked(),
          attempt: a && { id: a.attemptId, stage: a.stage, kind: a.kind, left: gb.remainingMs(a.attemptId), moves: (a.moves || []).length, live: !!gb.attemptFor(a.stage) },
          clear: clear && { state: clear.state, line: clear.line }, busy,
          dlg: dlg.open ? dlg.innerText : null, theirModal: modal.open ? modal.innerText : null,
          lives: sm() ? gb.lives : null, next: nextStage(), highest: highest(),
          time: timeChip.hidden ? null : timeChip.textContent, mainClear: one('main').classList.contains('clear'),
          nextShown: getComputedStyle(one('#next')).display !== 'none', status: getComputedStyle(statusBtn).display !== 'none' ? statusBtn.textContent : null,
          rec: rec.hidden ? null : rec.innerText, music: music.textContent, livesCell: livesCell.textContent
        };
      },
      dialogButtons: () => [...dlg.querySelectorAll('button')].map((b) => b.textContent)
    };
  }
})();

start(save.last||1);requestAnimationFrame(frame)

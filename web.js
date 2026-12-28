// Only the public web version loads this file: home screen help, offline use, updates and sending a backup file
{
window.homeApp = true;
const $ = id => document.getElementById(id), iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let offer = null, waiting = null;
document.querySelector('#more .secs').insertAdjacentHTML('beforeend', '<section id="appbox"><h3>This app</h3><div class="hb"><button class="b" id="addhome">Add to Home Screen</button><button class="b go" id="fresh" hidden>Update now<small>Your game is kept</small></button></div></section>');
document.body.insertAdjacentHTML('beforeend', `<dialog id="home" class="box" aria-label="Add to Home Screen"><div class="sh"><div class="top"><h2>Add to Home Screen</h2><button class="b" data-close>Close</button></div><div id="homehow"></div></div></dialog>`);
const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 7 7l1.400 1.400L11 5.800V15h2V5.800l2.600 2.600L17 7ZM5 10h4v2H7v8h10v-8h-2v-2h4v12H5Z"/></svg>';
function help() {
  $('homehow').innerHTML = `<p>It gets its own icon, fills the screen and opens without the internet.</p>${offer ? '<button class="b go" id="install" style="width:100%">Install</button>' : iOS ? `<ol><li>Tap Share ${share}. If you don’t see it, tap the ⋯ button first.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then open it from the new icon.</li></ol><p>Do this before your first game. The icon version keeps its own games and players, separate from this browser page.</p>` : '<p>Open your browser’s menu and choose <b>Install</b> or <b>Add to Home screen</b>.</p>'}`;
  $('home').showModal();
}
const boxes = () => { $('addhome').hidden = installed(); $('fresh').hidden = !waiting; $('appbox').hidden = installed() && !waiting; };
$('home').addEventListener('click', e => {
  if (e.target.closest('[data-close]')) $('home').close();
  if (e.target.id === 'install' && offer) { offer.prompt(); offer.userChoice.finally(() => { offer = null; $('home').close(); boxes(); }); }
});
$('addhome').onclick = () => { $('more').close(); help(); };
$('fresh').onclick = () => { $('fresh').disabled = true; waiting?.postMessage('update'); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
addEventListener('appinstalled', () => { offer = null; boxes(); });
try { if (!window.joining && !installed() && (iOS || android) && !localStorage.getItem('mtg-home')) { localStorage.setItem('mtg-home', '1'); setTimeout(() => { if (!document.querySelector('dialog[open]')) help(); }, 900); } } catch {}
boxes();
// Send the backup through the phone's share sheet, or download it where there is none
window.shareFile ||= async (name, text) => {
  const file = new File([text], name, { type: 'application/json' }), plain = new File([text], name.replace(/json$/, 'txt'), { type: 'text/plain' });
  for (const f of [file, plain]) if (navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { throw new Error(e.name === 'AbortError' ? 'cancelled' : 'failed'); } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker; let had = !!sw.controller;
  const ready = w => { waiting = w; boxes(); };
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    if (reg.waiting && had) ready(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) ready(w); }); });
    addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  sw.addEventListener('controllerchange', () => { if (had) location.reload(); had = true; });
  sw.ready.then(r => setTimeout(() => r.active?.postMessage('cards'), 4000));
  navigator.storage?.persist?.().catch(() => {});
}
}

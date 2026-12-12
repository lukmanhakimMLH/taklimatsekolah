// Player YouTube "terkunci" untuk Ruang Belajar FCPO.
// Klien tak boleh tekan apa-apa yang bawa keluar ke YouTube (tajuk, logo, video cadangan, "More videos").
// Kawalan sendiri: main/jeda, bar masa, skrin penuh.
// Nota iPhone: video YouTube hanya boleh mula bila jari tekan terus dalam iframe. Jadi sebelum mula,
// hanya bahagian tengah (butang ▶ YouTube) dibiarkan terbuka; atas & bawah ditutup. Selepas video main,
// seluruh video ditutup lapisan telus dan semua kawalan melalui butang kita.

let apiJanji;
const muatApi = () => apiJanji ||= new Promise(res => {
  if (window.YT?.Player) return res(window.YT);
  const lama = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { lama?.(); res(window.YT); };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
  document.head.appendChild(s);
});

const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`; };

export const ytHtml = (id, tajuk = '') => `
<div class="yt" data-yt="${id}">
  <div class="yt-skrin">
    <div class="yt-frame"></div>
    <div class="yt-tudung atas"></div><div class="yt-tudung bawah"></div>
    <div class="yt-tutup" hidden><b class="yt-ikon"></b></div>
    <button class="yt-keluar" data-yt-act="penuh" aria-label="Keluar skrin penuh" hidden>✕</button>
  </div>
  <div class="yt-kawal">
    <button data-yt-act="main" aria-label="Main / jeda">▶</button>
    <div class="yt-bar" data-yt-act="lompat"><i></i></div>
    <span class="yt-masa">0:00</span>
    <button data-yt-act="penuh" aria-label="Skrin penuh">⛶</button>
  </div>
  <span class="yt-sr">${tajuk}</span>
</div>`;

export async function pasangYT(root) {
  const el = root.querySelector('[data-yt]'); if (!el || el.dataset.siap) return;
  el.dataset.siap = 1;
  const id = el.dataset.yt, skrin = el.querySelector('.yt-skrin'), tutup = el.querySelector('.yt-tutup'),
    btnMain = el.querySelector('[data-yt-act=main]'), bar = el.querySelector('.yt-bar i'), masa = el.querySelector('.yt-masa'),
    btnKeluar = el.querySelector('.yt-keluar');
  let p, sedia = false, mulaSekali = false, poll = 0, penuhCss = false;

  const kemas = () => {
    if (!sedia) return;
    const t = p.getCurrentTime?.() || 0, d = p.getDuration?.() || 0;
    bar.style.width = d ? `${t / d * 100}%` : '0';
    masa.textContent = `${mmss(t)} / ${mmss(d)}`;
  };
  const keadaan = s => { // -1 belum, 0 tamat, 1 main, 2 jeda, 3 buffer, 5 sedia
    const Y = window.YT.PlayerState;
    if (s === Y.PLAYING || s === Y.BUFFERING) { mulaSekali = true; el.classList.add('mula'); }
    el.classList.toggle('main', s === Y.PLAYING || s === Y.BUFFERING);
    el.classList.toggle('jeda', s === Y.PAUSED);
    el.classList.toggle('tamat', s === Y.ENDED);
    tutup.hidden = !mulaSekali;
    btnMain.textContent = s === Y.PLAYING || s === Y.BUFFERING ? '❚❚' : s === Y.ENDED ? '↻' : '▶';
    clearInterval(poll); if (s === Y.PLAYING) poll = setInterval(kemas, 300);
    kemas();
  };
  const togol = () => {
    if (!sedia) return;
    const s = p.getPlayerState();
    if (s === 1 || s === 3) p.pauseVideo();
    else { if (s === 0) p.seekTo(0, true); p.playVideo(); }
  };

  // ---- skrin penuh ----
  const bolehApi = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const sedangApi = () => (document.fullscreenElement || document.webkitFullscreenElement) === el;
  const saizCss = () => {
    const w = window.innerWidth, h = window.innerHeight, potret = h > w;
    el.style.setProperty('--pw', `${potret ? h : w}px`); el.style.setProperty('--ph', `${potret ? w : h}px`);
    el.classList.toggle('putar', potret);
  };
  const masukPenuh = async () => {
    if (bolehApi) {
      try { await (el.requestFullscreen?.({ navigationUI: 'hide' }) || el.webkitRequestFullscreen?.()); } catch { return masukCss(); }
      try { await screen.orientation?.lock?.('landscape'); } catch {}
      return;
    }
    masukCss();
  };
  const masukCss = () => { penuhCss = true; saizCss(); el.classList.add('penuh'); document.documentElement.classList.add('yt-kunci'); btnKeluar.hidden = false; addEventListener('resize', saizCss); };
  const keluarCss = () => { penuhCss = false; el.classList.remove('penuh', 'putar'); document.documentElement.classList.remove('yt-kunci'); btnKeluar.hidden = true; removeEventListener('resize', saizCss); };
  const keluarPenuh = () => {
    if (penuhCss) return keluarCss();
    try { screen.orientation?.unlock?.(); } catch {}
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  };
  const ubahApi = () => { el.classList.toggle('penuh-api', sedangApi()); btnKeluar.hidden = !sedangApi() && !penuhCss; };
  document.addEventListener('fullscreenchange', ubahApi); document.addEventListener('webkitfullscreenchange', ubahApi);

  el.addEventListener('click', e => {
    const a = e.target.closest('[data-yt-act]')?.dataset.ytAct;
    if (a === 'main') togol();
    else if (a === 'penuh') (penuhCss || sedangApi()) ? keluarPenuh() : masukPenuh();
    else if (a === 'lompat' && sedia) {
      const r = e.target.closest('.yt-bar').getBoundingClientRect(), putar = el.classList.contains('putar') && penuhCss;
      const f = Math.max(0, Math.min(1, putar ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width));
      p.seekTo(f * (p.getDuration() || 0), true); if (!mulaSekali) p.playVideo(); setTimeout(kemas, 150);
    } else if (e.target.closest('.yt-tutup')) togol();
  });

  // berhenti & bersih bila halaman bertukar
  const hilang = new MutationObserver(() => {
    if (document.body.contains(el)) return;
    clearInterval(poll); keluarCss(); hilang.disconnect();
    document.removeEventListener('fullscreenchange', ubahApi); document.removeEventListener('webkitfullscreenchange', ubahApi);
    try { p?.destroy(); } catch {}
  });
  hilang.observe(document.body, { childList: true, subtree: true });

  const YT = await muatApi();
  if (!document.body.contains(el)) return;
  p = new YT.Player(el.querySelector('.yt-frame'), {
    host: 'https://www.youtube-nocookie.com', videoId: id, width: '100%', height: '100%',
    playerVars: { controls: 0, rel: 0, playsinline: 1, modestbranding: 1, fs: 0, disablekb: 1, iv_load_policy: 3, cc_load_policy: 0, origin: location.origin },
    events: {
      onReady: () => { sedia = true; el.classList.add('sedia'); kemas(); },
      onStateChange: e => keadaan(e.data),
    },
  });
  el.ytPlayer = p;
}

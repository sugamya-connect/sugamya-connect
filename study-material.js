/* अध्ययन सामग्री — ऑडियो प्लेयर।
   हर .player में data-audio="file.mp3" होता है।
   बटन: data-act="play" (चलाओ/रोको), data-act="back" (−15s), data-act="fwd" (+15s)।
   status line: .status[role="status"] */

(function () {
  "use strict";

  var players = [];

  function two(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function clock(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + two(s);
  }

  function stopOthers(current) {
    players.forEach(function (p) {
      if (p.root !== current.root) p.pause();
    });
  }

  function setup(root) {
    var src = root.getAttribute("data-audio");
    if (!src) return;

    var audio = new Audio();
    audio.preload = "metadata";
    audio.src = src;

    var btnPlay = root.querySelector('[data-act="play"]');
    var btnBack = root.querySelector('[data-act="back"]');
    var btnFwd = root.querySelector('[data-act="fwd"]');
    var status = root.querySelector(".status");

    var api = {
      root: root,
      pause: function () {
        if (!audio.paused) audio.pause();
      }
    };
    players.push(api);

    function say(text) {
      if (status) status.textContent = text;
    }

    function label(isPlaying) {
      if (!btnPlay) return;
      btnPlay.textContent = isPlaying ? "रोको" : "चलाओ";
      btnPlay.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    }

    function refresh() {
      var total = audio.duration ? clock(audio.duration) : "--:--";
      say((audio.paused ? "रुका हुआ" : "चल रहा है") + " · " + clock(audio.currentTime) + " / " + total);
    }

    audio.addEventListener("loadedmetadata", refresh);
    audio.addEventListener("timeupdate", refresh);
    audio.addEventListener("play", function () {
      stopOthers(api);
      label(true);
      refresh();
    });
    audio.addEventListener("pause", function () {
      label(false);
      refresh();
    });
    audio.addEventListener("ended", function () {
      label(false);
      say("पूरा हो गया · " + clock(audio.duration));
    });
    audio.addEventListener("error", function () {
      label(false);
      say("ऑडियो नहीं चला। नीचे MP3 की सीधी लिंक से खोलें।");
    });

    if (btnPlay) {
      btnPlay.addEventListener("click", function () {
        if (audio.paused) {
          audio.play().catch(function () {
            say("ऑडियो नहीं चला। नीचे MP3 की सीधी लिंक से खोलें।");
          });
        } else {
          audio.pause();
        }
      });
    }

    if (btnBack) {
      btnBack.addEventListener("click", function () {
        audio.currentTime = Math.max(0, audio.currentTime - 15);
        refresh();
      });
    }

    if (btnFwd) {
      btnFwd.addEventListener("click", function () {
        var end = audio.duration || audio.currentTime + 15;
        audio.currentTime = Math.min(end, audio.currentTime + 15);
        refresh();
      });
    }

    refresh();
  }

  function init() {
    var nodes = document.querySelectorAll(".player[data-audio]");
    Array.prototype.forEach.call(nodes, setup);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* भाषा बदलना */
(function () {
  var h = document.documentElement;
  var btn = document.getElementById('lang');
  var T = {hi: 'अध्ययन सामग्री | सुगम्य कनेक्ट', en: 'Study material | Sugamya Connect'};
  function setLang(l) {
    h.setAttribute('data-lang', l);
    h.setAttribute('lang', l);
    document.title = T[l] || T.hi;
    if (btn) btn.setAttribute('aria-label', l === 'hi' ? 'Switch language to English' : 'भाषा हिन्दी में बदलें');
    try { localStorage.setItem('sg-lang', l); } catch (e) {}
  }
  try { var saved = localStorage.getItem('sg-lang'); if (saved === 'en') setLang('en'); } catch (e) {}
  if (btn) btn.addEventListener('click', function () {
    setLang(h.getAttribute('data-lang') === 'en' ? 'hi' : 'en');
  });
})();

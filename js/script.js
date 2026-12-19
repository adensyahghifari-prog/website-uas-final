document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // DURASI INTRO VORTEX (BISA DIGANTI: 5, 8, 10, 15, dst.)
  // =========================================================
  const DURASI_INTRO_DETIK = 3;

  // 1. MENU TOGGLE RESPONSIF (HP)
  const tombolMenu = document.getElementById("menuToggle");
  const daftarMenu = document.getElementById("navMenu");

  if (tombolMenu && daftarMenu) {
    tombolMenu.addEventListener("click", () => {
      daftarMenu.classList.toggle("terbuka");
    });
  }

  // 2. INTRO VORTEX TUNNEL + BAHASA PEMROGRAMAN + 🔥⚡💥💫✨ + SUARA
  if (!sessionStorage.getItem("introSudahTampil")) {
    let sisa = DURASI_INTRO_DETIK;
    let animId = null;
    let audioCtx = null;
    let suaraAktif = false;

    const overlay = document.createElement("div");
    overlay.id = "introOverlay";
    overlay.innerHTML = `
      <canvas id="tornadoCanvas"></canvas>
      <div class="nexora-panel">
        <h2>Fathur’s Blue Personal Library</h2>
        <div class="nexora-sub">Initializing Digital Archive &amp; Catalog...</div>
        <div class="intro-timer" id="introTimer">Entering in ${sisa}s</div>
      </div>
      <div class="intro-pojok">
        <button type="button" id="btnSuaraIntro" class="intro-btn-suara">Sound</button>
        <button type="button" id="btnMasukWeb" class="intro-btn-masuk">Enter</button>
      </div>
    `;
    document.body.appendChild(overlay);

    const canvas = document.getElementById("tornadoCanvas");
    const ctx = canvas.getContext("2d");

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const kataKode = [
      "HTML", "CSS", "JAVASCRIPT", "PYTHON", "C++", "JAVA", "SQL", "PHP",
      "TYPESCRIPT", "GO", "RUST", "SELECT *", "FETCH()", "JSON", "MARC21", "OPAC"
    ];
    const emojis = ["🔥", "⚡", "💥", "💫", "✨"];

    // Ring terowongan spiral seperti di video
    const jumlahRing = 18;
    const itemPerRing = 16;
    const rings = Array.from({ length: jumlahRing }, (_, rIdx) => {
      return Array.from({ length: itemPerRing }, (_, i) => {
        const pakaiEmoji = (rIdx + i) % 9 === 0;
        return {
          pakaiEmoji,
          teks: pakaiEmoji
            ? emojis[(rIdx * 3 + i) % emojis.length]
            : kataKode[(rIdx * 5 + i) % kataKode.length],
          sudutOffset: (i / itemPerRing) * Math.PI * 2
        };
      });
    });

    const mulaiWaktu = performance.now();

    const gambarTunnel = (sekarang) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy) * 0.95;
      const elapsed = (sekarang - mulaiWaktu) / 1000;
      const progress = Math.min(elapsed / DURASI_INTRO_DETIK, 1);

      ctx.clearRect(0, 0, w, h);

      // Lubang pusaran di tengah (sedikit mengecil/menarik saat mendekati akhir)
      const lubangR = 65 + Math.sin(elapsed * 2) * 8;

      for (let r = 0; r < jumlahRing; r++) {
        // Kedalaman bergerak dari luar ke dalam (efek tersedot terowongan)
        const depth = ((r / jumlahRing) + elapsed * (0.28 + progress * 0.35)) % 1;
        const radius = lubangR + Math.pow(depth, 1.35) * maxR;
        const twist = (1 - depth) * 5.2 + elapsed * 1.45;
        const alpha = Math.min(1, depth * 1.35);

        // Garis lingkar samar terowongan
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.08 + depth * 0.16})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const sel = rings[r];
        for (let i = 0; i < itemPerRing; i++) {
          const item = sel[i];
          const sudut = item.sudutOffset + twist;
          const x = cx + Math.cos(sudut) * radius;
          const y = cy + Math.sin(sudut) * radius * 0.88;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(sudut + Math.PI / 2);
          ctx.globalAlpha = alpha;

          if (item.pakaiEmoji) {
            const ukuranEmoji = Math.max(12, Math.round(11 + depth * 18));
            ctx.font = `${ukuranEmoji}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(item.teks, 0, 0);
          } else {
            const ukuranFont = Math.max(9, Math.round(8 + depth * 12));
            ctx.font = `700 ${ukuranFont}px Consolas, "Courier New", monospace`;
            ctx.fillStyle = i % 2 === 0 ? "#60a5fa" : "#bae6fd";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(item.teks, 0, 0);
          }

          ctx.restore();
        }
      }

      // Vignette gelap di tengah agar kotak judul tetap terbaca jelas
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.min(w, h) * 0.42);
      grad.addColorStop(0, "rgba(2, 6, 23, 0.92)");
      grad.addColorStop(0.65, "rgba(4, 15, 34, 0.45)");
      grad.addColorStop(1, "rgba(2, 6, 23, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      animId = requestAnimationFrame(gambarTunnel);
    };

    animId = requestAnimationFrame(gambarTunnel);

    // Efek suara angin/portal (Web Audio API)
    const aktifkanSuara = () => {
      if (suaraAktif) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      audioCtx = new AudioCtx();
      const bufferSize = audioCtx.sampleRate * DURASI_INTRO_DETIK;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 6;
      filter.frequency.setValueAtTime(180, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1600, audioCtx.currentTime + DURASI_INTRO_DETIK);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.14, audioCtx.currentTime + 2);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + DURASI_INTRO_DETIK);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start();
      noise.stop(audioCtx.currentTime + DURASI_INTRO_DETIK);

      suaraAktif = true;
      const btnSuara = document.getElementById("btnSuaraIntro");
      if (btnSuara) btnSuara.textContent = "Sound On";
    };

    const timerEl = document.getElementById("introTimer");
    const interval = setInterval(() => {
      sisa--;
      if (sisa > 0 && timerEl) {
        timerEl.textContent = `Entering in ${sisa}s`;
      } else {
        tutupIntro();
      }
    }, 1000);

    const tutupIntro = () => {
      clearInterval(interval);
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
      if (audioCtx && audioCtx.state !== "closed") {
        audioCtx.close().catch(() => {});
      }
      overlay.classList.add("masuk-selesai");
      sessionStorage.setItem("introSudahTampil", "true");
      setTimeout(() => overlay.remove(), 800);
    };

    document.getElementById("btnSuaraIntro").addEventListener("click", aktifkanSuara);
    document.getElementById("btnMasukWeb").addEventListener("click", tutupIntro);

    overlay.addEventListener(
      "click",
      (e) => {
        if (e.target.id !== "btnMasukWeb") aktifkanSuara();
      },
      { once: true }
    );
  }

  // 3. SHADOW NAVBAR & TOMBOL KEMBALI KE ATAS
  const header = document.querySelector(".site-header");
  const btnKeAtas = document.createElement("button");
  btnKeAtas.id = "btnKeAtas";
  btnKeAtas.type = "button";
  btnKeAtas.setAttribute("aria-label", "Kembali ke atas");
  btnKeAtas.textContent = "↑";
  document.body.appendChild(btnKeAtas);

  window.addEventListener("scroll", () => {
    const posisi = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", posisi > 20);
    }
    btnKeAtas.classList.toggle("muncul", posisi > 300);
  });

  btnKeAtas.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 4. ANIMASI MUNCUL HALUS (REVEAL) PADA KARTU
  const elemenAnimasi = document.querySelectorAll(
    ".card-koleksi, .card-katalog, .card-layanan, .card-berita, .vmt-kartu, .alur-item, .kontak-card"
  );

  if ("IntersectionObserver" in window && elemenAnimasi.length > 0) {
    elemenAnimasi.forEach((el) => el.classList.add("reveal-item"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("tampil");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    elemenAnimasi.forEach((el) => observer.observe(el));
  }
});

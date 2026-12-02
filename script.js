(function () {
  var WA_NUMBER = "6287744940323";
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Mobile Navigation Drawer */
  var nav = document.getElementById("main-nav");
  var menuBtn = document.getElementById("menu-toggle");

  function setMenu(open) {
    if (!nav || !menuBtn) return;
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* 2. Curated Hero Text Animations (per-word-crossfade + micro-scale-fade) */
  function initHeroTextMotion() {
    var scaleEl = document.querySelector("[data-animate-scale]");
    var wordTarget = document.querySelector("[data-animate-words]");

    if (reducedMotion) {
      if (scaleEl) scaleEl.classList.add("is-in");
      return;
    }

    if (wordTarget) {
      var wordIndex = 0;
      var wrapTextNodes = function (node) {
        if (node.nodeType === 3) {
          var parts = node.nodeValue.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              var span = document.createElement("span");
              span.className = "word-unit";
              span.style.setProperty("--word-delay", wordIndex * 70 + "ms");
              span.textContent = part;
              frag.appendChild(span);
              wordIndex += 1;
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          Array.prototype.slice.call(node.childNodes).forEach(wrapTextNodes);
        }
      };

      wrapTextNodes(wordTarget);

      requestAnimationFrame(function () {
        if (scaleEl) scaleEl.classList.add("is-in");
        wordTarget.querySelectorAll(".word-unit").forEach(function (w) {
          w.classList.add("is-in");
        });
      });
    } else if (scaleEl) {
      requestAnimationFrame(function () {
        scaleEl.classList.add("is-in");
      });
    }
  }

  /* 3. Scroll-Triggered Stagger Reveals + Animated Counters */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (!target || reducedMotion) return;

    var duration = 900;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(target * eased);
      el.textContent = current.toLocaleString("id-ID") + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function initScrollReveals() {
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
      var items = group.querySelectorAll("[data-reveal]");
      items.forEach(function (item, idx) {
        item.style.setProperty("--reveal-delay", Math.min(idx * 75, 420) + "ms");
      });
    });

    var revealEls = document.querySelectorAll("[data-reveal]");
    var counterEls = document.querySelectorAll("[data-count]");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

    var countObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counterEls.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* 4. Scroll Progress Bar, Active Nav Scrollspy & Subtle Hero Parallax */
  function initScrollAndParallax() {
    var progressBar = document.getElementById("scroll-progress");
    var navLinks = Array.prototype.slice.call(document.querySelectorAll("#main-nav a"));
    var sections = navLinks
      .map(function (link) {
        var id = link.getAttribute("href");
        return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";

        var activeIdx = -1;
        var offset = window.scrollY + 140;
        sections.forEach(function (sec, idx) {
          if (sec.offsetTop <= offset) activeIdx = idx;
        });
        navLinks.forEach(function (link, idx) {
          link.classList.toggle("is-active", idx === activeIdx);
        });

        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var heroVisual = document.getElementById("hero-visual");
    var cutout = heroVisual ? heroVisual.querySelector(".hero__cutout") : null;
    if (heroVisual && cutout && !reducedMotion && window.innerWidth >= 960) {
      heroVisual.addEventListener("mousemove", function (e) {
        var rect = heroVisual.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        cutout.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0)";
      });
      heroVisual.addEventListener("mouseleave", function () {
        cutout.style.transform = "translate3d(0, 0, 0)";
      });
    }
  }

  /* 5. Interactive Package Recommender */
  function initPackageRecommender() {
    var pills = document.querySelectorAll(".rec-pill");
    var cards = document.querySelectorAll("[data-plan-card]");
    var recNote = document.getElementById("rec-note");
    var paketSelect = document.getElementById("paket-select");

    var noteCopy = {
      "30": "Rekomendasi: <strong>Micro 30 Mbps (Rp150.000/bln)</strong> — hemat dan stabil untuk warung, kios &amp; 1–2 kamera CCTV.",
      "50": "Rekomendasi: <strong>Micro 50 Mbps (Rp165.000/bln)</strong> — paling pas untuk kasir POS, beberapa CCTV, dan aktivitas tim.",
      "100": "Rekomendasi: <strong>Micro 100 Mbps (Rp180.000/bln)</strong> — maksimal untuk live streaming jualan, multi-CCTV, dan banyak perangkat."
    };

    var selectValue = {
      "30": "Micro 30 Mbps (Rp150.000/bln)",
      "50": "Micro 50 Mbps (Rp165.000/bln)",
      "100": "Micro 100 Mbps (Rp180.000/bln)"
    };

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var plan = pill.getAttribute("data-plan");
        pills.forEach(function (p) {
          var active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-selected", String(active));
        });

        cards.forEach(function (c) {
          c.classList.toggle("is-recommended", c.getAttribute("data-plan-card") === plan);
        });

        if (recNote && noteCopy[plan]) recNote.innerHTML = noteCopy[plan];
        if (paketSelect && selectValue[plan]) paketSelect.value = selectValue[plan];
      });
    });
  }

  /* 6. Baim's 1-2 Click Google Maps Pin -> WhatsApp Coverage Flow */
  function initCoverageMapAndForm() {
    var form = document.getElementById("coverage-form");
    if (!form) return;

    var gpsBtn = document.getElementById("btn-gps");
    var searchInput = document.getElementById("map-search");
    var searchBtn = document.getElementById("btn-search-loc");
    var mapEl = document.getElementById("coverage-map");
    var mapShell = document.getElementById("map-shell");
    var pinStatus = document.getElementById("pin-status");
    var pinStatusText = document.getElementById("pin-status-text");
    var chip1 = document.getElementById("chip-step-1");
    var chip2 = document.getElementById("chip-step-2");
    var sendBtn = document.getElementById("btn-send-wa");
    var errEl = document.getElementById("form-error");
    var okEl = document.getElementById("form-ok");

    var map = null;
    var marker = null;

    function showError(msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
    }

    function clearMessages() {
      if (errEl) errEl.hidden = true;
      if (okEl) okEl.hidden = true;
    }

    function markPinLocked(labelText) {
      if (pinStatus) pinStatus.classList.add("is-locked");
      if (pinStatusText) pinStatusText.textContent = labelText;
      if (chip1) {
        chip1.classList.remove("is-active");
        chip1.classList.add("is-done");
      }
      if (chip2) chip2.classList.add("is-active");
      if (sendBtn) sendBtn.classList.add("is-ready");
    }

    function setPin(lat, lng, shouldFly) {
      clearMessages();
      var latStr = Number(lat).toFixed(6);
      var lngStr = Number(lng).toFixed(6);
      var mapsUrl = "https://maps.google.com/?q=" + latStr + "," + lngStr;

      form.lokasi.value = mapsUrl;
      markPinLocked("Titik terkunci (" + latStr + ", " + lngStr + ") · Klik tombol kuning di bawah!");

      if (map && window.L) {
        if (!marker) {
          var pinIcon = window.L.divIcon({
            className: "custom-pin-marker",
            html: '<svg width="32" height="38" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 28C12 28 22 19.2 22 11C22 5.477 17.523 1 12 1C6.477 1 2 5.477 2 11C2 19.2 12 28 12 28Z" fill="#C80A4B" stroke="#FFFFFF" stroke-width="2"/><circle cx="12" cy="11" r="4" fill="#FBB900"/></svg>',
            iconSize: [32, 38],
            iconAnchor: [16, 36]
          });
          marker = window.L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
          marker.on("dragend", function (ev) {
            var pos = ev.target.getLatLng();
            setPin(pos.lat, pos.lng, false);
          });
        } else {
          marker.setLatLng([lat, lng]);
        }

        if (shouldFly) {
          map.flyTo([lat, lng], 17, { duration: 0.7 });
        }
      }
    }

    if (mapEl && window.L) {
      try {
        map = window.L.map(mapEl, { scrollWheelZoom: false }).setView([-6.2088, 106.8456], 11);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
          maxZoom: 19
        }).addTo(map);

        map.on("click", function (e) {
          setPin(e.latlng.lat, e.latlng.lng, false);
        });
      } catch (_err) {
        if (mapShell) mapShell.hidden = true;
      }
    } else if (mapShell) {
      mapShell.hidden = true;
    }

    if (gpsBtn) {
      gpsBtn.addEventListener("click", function () {
        clearMessages();
        if (!navigator.geolocation) {
          showError("GPS tidak tersedia di perangkat ini. Silakan tap langsung di peta atau tempel link Google Maps.");
          return;
        }

        var labelSpan = gpsBtn.querySelector("span");
        var origText = labelSpan ? labelSpan.textContent : "";
        gpsBtn.disabled = true;
        if (labelSpan) labelSpan.textContent = "Mengambil titik GPS...";

        navigator.geolocation.getCurrentPosition(
          function (pos) {
            setPin(pos.coords.latitude, pos.coords.longitude, true);
            gpsBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "Titik GPS Terkunci ✓ (Ambil Ulang)";
          },
          function () {
            showError("Izin GPS ditolak. Tap langsung di peta atau cari nama kelurahan di kotak pencarian.");
            gpsBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = origText;
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    }

    function searchArea() {
      var q = searchInput ? searchInput.value.trim() : "";
      if (!q) return;
      clearMessages();

      if (!map) {
        form.lokasi.value = q;
        markPinLocked("Alamat diisi manual · Siap kirim ke WhatsApp!");
        return;
      }

      var orig = searchBtn ? searchBtn.textContent : "Cari";
      if (searchBtn) {
        searchBtn.disabled = true;
        searchBtn.textContent = "...";
      }

      fetch("https://nominatim.openstreetmap.org/search?format=json&countrycodes=id&limit=1&q=" + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (rows && rows.length > 0) {
            var lat = parseFloat(rows[0].lat);
            var lon = parseFloat(rows[0].lon);
            map.flyTo([lat, lon], 16, { duration: 0.7 });
            setPin(lat, lon, false);
          } else {
            showError("Area tidak ditemukan di peta. Coba ketik nama kecamatan/kota yang lebih umum atau tap peta.");
          }
        })
        .catch(function () {
          showError("Pencarian area gagal. Tap langsung di peta atau ketik alamat lengkap di bawah.");
        })
        .finally(function () {
          if (searchBtn) {
            searchBtn.disabled = false;
            searchBtn.textContent = orig;
          }
        });
    }

    if (searchBtn && searchInput) {
      searchBtn.addEventListener("click", searchArea);
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          searchArea();
        }
      });
    }

    form.lokasi.addEventListener("input", function () {
      if (form.lokasi.value.trim().length > 5) {
        markPinLocked("Link / alamat lokasi terisi · Siap kirim ke WhatsApp!");
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearMessages();

      var lokasi = form.lokasi.value.trim();
      var nama = form.nama.value.trim();
      var paket = form.paket ? form.paket.value : "";

      if (!lokasi) {
        showError("Pilih titik lokasi dulu lewat tombol GPS, tap peta, atau ketik alamat usaha Anda.");
        if (gpsBtn) gpsBtn.classList.add("is-highlight");
        return;
      }

      var lines = [
        "Halo Agen Resmi Linknet SMB, mohon bantu cek coverage lokasi usaha saya:",
        "Titik Lokasi / Maps: " + lokasi
      ];
      if (nama) lines.push("Nama / Usaha: " + nama);
      if (paket) lines.push("Paket Diminati: " + paket);

      var waUrl = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(waUrl, "_blank", "noopener");
      if (okEl) okEl.hidden = false;
    });

    document.querySelectorAll(".js-go-coverage").forEach(function (cta) {
      cta.addEventListener("click", function () {
        if (!gpsBtn) return;
        setTimeout(function () {
          gpsBtn.classList.remove("is-highlight");
          void gpsBtn.offsetWidth;
          gpsBtn.classList.add("is-highlight");
        }, 450);
      });
    });
  }

  /* 7. Footer Copyright Year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  document.addEventListener("DOMContentLoaded", function () {
    initHeroTextMotion();
    initScrollReveals();
    initScrollAndParallax();
    initPackageRecommender();
    initCoverageMapAndForm();
  });
})();

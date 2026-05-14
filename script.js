'use strict';

/* ============================================================
   1. MOBILE MENU
   ============================================================ */
(function initMobileMenu() {
    const nav = document.getElementById('mobileNav');
    const btn = document.getElementById('hamburger');
    if (!nav || !btn) return;

    btn.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        btn.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
        if (nav.classList.contains('is-open') &&
            !nav.contains(e.target) && !btn.contains(e.target)) {
            nav.classList.remove('is-open');
            btn.classList.remove('is-open');
        }
    });

    nav.querySelectorAll('a').forEach(a =>
        a.addEventListener('click', () => {
            nav.classList.remove('is-open');
            btn.classList.remove('is-open');
        })
    );
})();

/* ============================================================
   2. PRODUCT IMAGE SLIDER (hero)
   ============================================================ */
(function initSlider() {
    const slides  = document.querySelectorAll('.slide');
    const thumbs  = document.querySelectorAll('.thumb');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    if (!slides.length) return;

    let current = 0;
    let autoTimer;

    function goTo(i) {
        slides[current].classList.remove('active');
        thumbs[current]?.classList.remove('active');
        current = (i + slides.length) % slides.length;
        slides[current].classList.add('active');
        thumbs[current]?.classList.add('active');
    }

    function resetAuto() {
        clearInterval(autoTimer);
        autoTimer = setInterval(() => goTo(current + 1), 4000);
    }

    prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAuto(); });
    thumbs.forEach(t => t.addEventListener('click', () => { goTo(+t.dataset.index); resetAuto(); }));

    resetAuto();
})();

/* ============================================================
   3. FAQ ACCORDION
   ============================================================ */
(function initFAQ() {
    document.querySelectorAll('.faq-item').forEach(item => {
        item.querySelector('.faq-q')?.addEventListener('click', () => {
            const wasOpen = item.classList.contains('is-open');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('is-open'));
            if (!wasOpen) item.classList.add('is-open');
        });
    });
})();

/* ============================================================
   4. APPLICATIONS CAROUSEL  +  ZOOM PREVIEW
   ============================================================ */
(function initApplicationsCarousel() {

    /* ── Data ────────────────────────────────────────────── */
    const ITEMS = [
        {
            img:   'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
        {
            img:   'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
        {
            img:   'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
        {
            img:   'https://images.unsplash.com/photo-1590725121839-892b458a74fe?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
        {
            img:   'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
        {
            img:   'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80&fit=crop',
            title: 'Fishnet Manufacturing',
            desc:  'High-performance twisting solutions for packaging yarn, strapping materials, and reinforcement threads used in modern packaging applications.',
        },
    ];

    /* ── DOM refs ────────────────────────────────────────── */
    const track    = document.getElementById('appTrack');
    const outer    = document.getElementById('appOuter');
    const prevBtn  = document.getElementById('appPrev');
    const nextBtn  = document.getElementById('appNext');
    const zoomCard  = document.getElementById('zoomPreview');
    const zoomImg   = document.getElementById('zoomImg');
    const zoomTitle = document.getElementById('zoomTitle');
    const zoomDesc  = document.getElementById('zoomDesc');
    if (!track || !outer) return;

    /* ── Constants ───────────────────────────────────────── */
    const GAP = 16;          /* must match CSS gap on .app-carousel__track */

    /* ── State ───────────────────────────────────────────── */
    let currentIndex = 0;
    let itemW        = 0;    /* computed card width, updated in update() */
    let zooming      = false;
    let hideZoomTimer = null;

    /* ─────────────────────────────────────────────────────
       How many cards are (partially) visible at once.
       Fractional part = "peek" of the next card.
    ───────────────────────────────────────────────────── */
    function getIPV() {
        const w = window.innerWidth;
        if (w < 640)  return 1.15;
        if (w < 960)  return 2.15;
        return 3.15;
    }

    /* ─────────────────────────────────────────────────────
       Get the pixel offset from the viewport left edge to
       where the page's content column starts.
       We measure the applications header element because it
       sits inside .container and has the correct left edge.
    ───────────────────────────────────────────────────── */
    function getLeftPad() {
        const ref = document.querySelector('.applications__header');
        return ref ? Math.round(ref.getBoundingClientRect().left) : 24;
    }

    /* ─────────────────────────────────────────────────────
       Build card DOM  (called once)
    ───────────────────────────────────────────────────── */
    function buildCards() {
        track.innerHTML = '';
        ITEMS.forEach((data, i) => {
            const card = document.createElement('div');
            card.className = 'app-card';
            card.setAttribute('role', 'group');
            card.setAttribute('aria-label', `Slide ${i + 1} of ${ITEMS.length}`);
            card.innerHTML = `
                <img src="${data.img}" alt="${data.title}" loading="lazy">
                <div class="app-card__overlay" aria-hidden="true">
                    <h4>${data.title}</h4>
                    <p>${data.desc}</p>
                </div>`;
            card.addEventListener('mouseenter', (e) => showZoom(data, e));
            card.addEventListener('mousemove',  moveZoom);
            card.addEventListener('mouseleave', hideZoom);
            track.appendChild(card);
        });
    }

    /* ─────────────────────────────────────────────────────
       Measure, size cards, apply transform.
       Called on init and every resize.
    ───────────────────────────────────────────────────── */
    function update() {
        const ipv     = getIPV();
        const leftPad = getLeftPad();         /* exact pixels, always reliable */

        /* Set track padding so card[0] aligns with page content */
        track.style.paddingLeft = `${leftPad}px`;

        /* Available width = from content left edge → viewport right edge */
        const availW  = window.innerWidth - leftPad;
        const numGaps = Math.ceil(ipv) - 1;  /* gaps between all visible cards */
        itemW         = Math.floor((availW - GAP * numGaps) / ipv);

        const maxIndex = Math.max(0, ITEMS.length - Math.floor(ipv));
        currentIndex   = Math.min(currentIndex, maxIndex);

        /* Apply card widths */
        track.querySelectorAll('.app-card').forEach(card => {
            card.style.width     = `${itemW}px`;
            card.style.flexShrink = '0';
        });

        slideTo(currentIndex, false);        /* instant reposition on resize */
    }

    /* ─────────────────────────────────────────────────────
       Slide the track to a given index.
       animated=false → instant snap (used on resize)
    ───────────────────────────────────────────────────── */
    function slideTo(index, animated = true) {
        const ipv      = getIPV();
        const maxIndex = Math.max(0, ITEMS.length - Math.floor(ipv));
        currentIndex   = Math.max(0, Math.min(index, maxIndex));

        const offset   = currentIndex * (itemW + GAP);

        if (!animated) {
            /* Temporarily disable transition for instant snap */
            track.style.transition = 'none';
            track.style.transform  = `translateX(-${offset}px)`;
            /* Re-enable after one frame */
            requestAnimationFrame(() => {
                track.style.transition = '';
            });
        } else {
            track.style.transform = `translateX(-${offset}px)`;
        }

        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex >= maxIndex;
    }

    /* ─────────────────────────────────────────────────────
       Navigation buttons
    ───────────────────────────────────────────────────── */
    prevBtn?.addEventListener('click', () => slideTo(currentIndex - 1));
    nextBtn?.addEventListener('click', () => slideTo(currentIndex + 1));

    /* ─────────────────────────────────────────────────────
       Touch / swipe support
    ───────────────────────────────────────────────────── */
    let touchStartX = 0;
    outer.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    outer.addEventListener('touchend', e => {
        const delta = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(delta) < 40) return;
        slideTo(delta > 0 ? currentIndex + 1 : currentIndex - 1);
    }, { passive: true });

    /* ─────────────────────────────────────────────────────
       ZOOM PREVIEW
    ───────────────────────────────────────────────────── */
    function showZoom(data, e) {
        if (!zoomCard) return;
        clearTimeout(hideZoomTimer);
        zooming = true;

        zoomImg.src             = data.img;
        zoomImg.alt             = data.title;
        zoomTitle.textContent   = data.title;
        zoomDesc.textContent    = data.desc;

        placeZoom(e.clientX, e.clientY);

        /* Two rAF frames so the position is set before the CSS transition fires */
        requestAnimationFrame(() => requestAnimationFrame(() => {
            zoomCard.classList.add('is-visible');
        }));
    }

    function moveZoom(e) {
        if (zooming) placeZoom(e.clientX, e.clientY);
    }

    function hideZoom() {
        zooming = false;
        hideZoomTimer = setTimeout(() => {
            if (!zooming) zoomCard?.classList.remove('is-visible');
        }, 80);
    }

    function placeZoom(cx, cy) {
        if (!zoomCard) return;
        const W = 340, H = 340, OFF = 22;
        let x = cx + OFF, y = cy + OFF;
        if (x + W > window.innerWidth  - 8) x = cx - W - OFF;
        if (y + H > window.innerHeight - 8) y = cy - H - OFF;
        zoomCard.style.left = `${x}px`;
        zoomCard.style.top  = `${y}px`;
    }

    /* ─────────────────────────────────────────────────────
       Debounced resize
    ───────────────────────────────────────────────────── */
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(update, 150);
    }, { passive: true });

    /* ── Init ── */
    buildCards();
    update();

})();

/* ============================================================
   5. MANUFACTURING PROCESS TABS
   ============================================================ */
(function initProcessTabs() {
    const tabs   = document.querySelectorAll('.process-tab');
    const panels = document.querySelectorAll('.process-panel');
    if (!tabs.length) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('is-active'));
            panels.forEach(p => p.classList.remove('is-active'));
            tab.classList.add('is-active');
            document.querySelector(`.process-panel[data-panel="${tab.dataset.tab}"]`)
                    ?.classList.add('is-active');
        });
    });
})();

/* ============================================================
   6. CONTACT FORM
   ============================================================ */
(function initContactForm() {
    document.getElementById('contactForm')?.addEventListener('submit', e => {
        e.preventDefault();
        alert('Thank you! Our team will contact you shortly.');
        e.target.reset();
    });
})();

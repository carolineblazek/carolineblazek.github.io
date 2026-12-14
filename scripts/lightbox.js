// Click any project photo or video to see it full screen, then step through
// every photo and video on the page with the ← → arrows (or the arrow keys).
// Slideshows (flipbook.js) open here too, stepping through their own pages.
// Close with the ×, Esc, or a click outside the media.
//
// Inline clips also start here. They carry preload="none" instead of
// autoplay, so a page downloads only the clips near the screen: each one
// plays as it scrolls into view and pauses once it's out of sight.
(() => {
    const clips = document.querySelectorAll("video[loop]");
    if (!clips.length) return;
    const near = new IntersectionObserver(entries => {
        entries.forEach(({ target: v, isIntersecting }) => {
            if (isIntersecting) v.play().catch(() => {});   // e.g. Low Power Mode: the poster stays
            else v.pause();
        });
    }, { rootMargin: "300px 0px" });
    clips.forEach(v => { v.muted = true; near.observe(v); });
})();

(() => {
    const pad = i => String(i).padStart(2, "0");

    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Full-screen view");
    box.innerHTML =
        '<button type="button" class="lightbox-close" aria-label="Close">×</button>' +
        '<div class="lightbox-media"></div>' +
        '<div class="lightbox-nav" hidden>' +
            '<button type="button" class="lightbox-prev" aria-label="Previous page">←</button>' +
            '<span class="lightbox-count"></span>' +
            '<button type="button" class="lightbox-next" aria-label="Next page">→</button>' +
        '</div>';
    document.body.appendChild(box);
    const media = box.querySelector(".lightbox-media");
    const nav = box.querySelector(".lightbox-nav");
    const count = box.querySelector(".lightbox-count");
    // While open: { total, index, items } for the page's media, or
    // { total, index, src(i), label, onChange(i) } for a slideshow
    let gallery = null;

    function show(node) {
        media.replaceChildren(node);
        if (!box.open) box.showModal();
    }

    // A copy of one photo or video, ready for full screen
    function present(el) {
        const copy = el.cloneNode(false);
        ["class", "loading", "tabindex", "role", "style"].forEach(a => copy.removeAttribute(a));
        // Project-page videos are encoded without an audio track, so there is
        // nothing to unmute here. Reckless is the one clip that keeps sound,
        // and it has its own toggle on the Archive page.
        if (copy.tagName === "VIDEO") {
            copy.muted = true;
            copy.controls = true;   // scrubbing
            copy.loop = true;
            copy.playsInline = true;
        }
        show(copy);
        if (copy.tagName === "VIDEO") copy.play().catch(() => {});
    }

    function render() {
        const g = gallery;
        count.textContent = pad(g.index) + " / " + pad(g.total);
        if (g.items) {
            present(g.items[g.index - 1]);
        } else {
            const img = new Image();
            img.src = g.src(g.index);
            img.alt = g.label + ", page " + g.index + " of " + g.total;
            show(img);
            if (g.onChange) g.onChange(g.index);   // keep the slideshow on the page in step
        }
    }

    function step(by) {
        const g = gallery;
        g.index = ((g.index - 1 + by + g.total) % g.total) + 1;
        render();
    }

    // One photo or video, with the rest of the page's media a step away
    function openMedia(el) {
        const items = [...document.querySelectorAll(".zoomable")];
        gallery = { items, total: items.length, index: items.indexOf(el) + 1 };
        nav.hidden = items.length < 2;
        render();
    }

    function openGallery(g) {
        gallery = g;
        nav.hidden = false;
        render();
    }

    window.Lightbox = { openMedia, openGallery };

    // Project-page rows, and the pieces in the Archive.
    const SELECTOR = ".row img:not(.flipbook-page), .row video, .piece img, .piece video";

    document.querySelectorAll(SELECTOR).forEach(el => {
        el.classList.add("zoomable");
        el.tabIndex = 0;
        el.setAttribute("role", "button");
        el.addEventListener("click", () => openMedia(el));
        el.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openMedia(el); }
        });
    });

    box.querySelector(".lightbox-close").addEventListener("click", () => box.close());
    box.querySelector(".lightbox-prev").addEventListener("click", () => step(-1));
    box.querySelector(".lightbox-next").addEventListener("click", () => step(1));
    box.addEventListener("click", e => { if (e.target === box || e.target === media) box.close(); });
    box.addEventListener("keydown", e => {
        if (!gallery) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
    });
    let x0 = null;
    media.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    media.addEventListener("touchend", e => {
        if (x0 === null || !gallery) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        x0 = null;
    });
    box.addEventListener("close", () => { media.replaceChildren(); gallery = null; });   // stops any video
})();

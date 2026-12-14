// Meta lines ("Type / Year", on cards and project pages): when one can't fit
// on a single line, stack it, type above year with no slash, rather than
// letting the type squeeze onto two lines with the year floating beside it.
// The type never wraps (CSS), so its natural width is always measurable.
(() => {
    document.querySelectorAll(".project-meta, .card-meta").forEach(meta => {
        let lastWidth = -1;
        const fit = () => {
            const width = meta.clientWidth;
            if (width === lastWidth) return;      // height changes from stacking don't count
            lastWidth = width;
            meta.classList.remove("is-stacked", "is-squeezed");  // measure the single-line version
            const kids = [...meta.children];
            const type = kids[0];
            const gap = parseFloat(getComputedStyle(meta).columnGap) || 0;
            // letter-spacing also follows the last letter, as blank space: don't count it
            const trail = el => parseFloat(getComputedStyle(el).letterSpacing) || 0;
            const need = kids.reduce((w, k) => w + k.scrollWidth, 0) + gap * (kids.length - 1) - trail(kids[kids.length - 1]);
            const stacked = need > width + 0.5;
            meta.classList.toggle("is-stacked", stacked);
            // stacked, the type may wrap between words only if it can't fit alone
            meta.classList.toggle("is-squeezed", stacked && type.scrollWidth - trail(type) > width + 0.5);
        };
        // Applied on the next frame: changing layout inside the observer's own
        // callback makes browsers report a "ResizeObserver loop" error.
        let queued = false;
        new ResizeObserver(() => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; fit(); });
        }).observe(meta);
        document.fonts.ready.then(() => { lastWidth = -1; fit(); });
    });
})();

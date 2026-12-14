// The name: each letter names its alternate face in data-alt (and optional
// data-alt-size). It is measured in both faces once the fonts are in; it sits
// at its default width and eases to the other face's width on hover, so the
// neighbouring letters slide aside. A click keeps a letter in its swapped face
// until it's clicked again, so the name can be recomposed.
(function () {
    const letters = document.querySelectorAll(".wm-letter");
    if (!letters.length) return;
    letters.forEach(l => {
        l.style.setProperty("--alt", "'" + l.dataset.alt + "'");
        if (l.dataset.altSize) {
            l.style.setProperty("--alt-size", l.dataset.altSize);
            l.style.setProperty("--alt-lh", String(1 / parseFloat(l.dataset.altSize)));
        }
        l.addEventListener("click", () => l.classList.toggle("is-pinned"));
    });

    // The alternate faces are never on screen at rest, so the browser won't
    // fetch them on its own. An invisible copy of each letter, set in its
    // alternate face, makes it ask for them.
    const warm = document.createElement("span");
    warm.setAttribute("aria-hidden", "true");
    warm.style.position = "absolute";
    warm.style.left = "-9999px";
    warm.style.top = "0";
    warm.style.visibility = "hidden";
    warm.style.pointerEvents = "none";
    letters.forEach(l => {
        const s = document.createElement("span");
        s.textContent = l.textContent;
        s.style.fontFamily = "'" + l.dataset.alt + "', serif";
        warm.appendChild(s);
    });
    document.body.appendChild(warm);
    void warm.offsetWidth; // force layout so the requests go out now

    function measure() {
        letters.forEach(l => {
            l.style.removeProperty("--w-base");
            l.style.removeProperty("--w-alt");
            const pinned = l.classList.contains("is-pinned");
            l.classList.remove("is-pinned");      // measure from rest, even if pinned
            const base = l.getBoundingClientRect().width;
            l.classList.add("is-alt");            // same styles as :hover
            const alt = l.getBoundingClientRect().width;
            l.classList.remove("is-alt");
            if (pinned) l.classList.add("is-pinned");
            l.style.setProperty("--w-base", base + "px");
            // Never narrower than at rest: a letter that shrank on hover would
            // slide out from under the cursor, un-hover, grow back, and flicker.
            l.style.setProperty("--w-alt", Math.max(base, alt) + "px");
        });
    }
    document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure); // any late arrivals
    // At most once a frame while a window is dragged
    let queued = false;
    window.addEventListener("resize", () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; measure(); });
    });
})();

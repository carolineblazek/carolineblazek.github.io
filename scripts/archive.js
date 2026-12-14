// Archive: each row's pieces sit side by side at one shared height, uncropped.
// A piece's share of the row is its aspect ratio (from its width/height
// attributes); the row's --sum caps how wide it gets (see stylesarchive.css).
document.querySelectorAll(".piece-media").forEach(row => {
    const pieces = [...row.querySelectorAll("img, video")];
    let sum = 0;
    pieces.forEach(el => {
        const ar = el.getAttribute("width") / el.getAttribute("height");
        el.style.setProperty("--ar", ar);
        sum += ar;
    });
    // flex-grow shares must add up to at least 1, or a lone piece won't fill its row
    pieces.forEach(el => el.style.setProperty("--grow", el.style.getPropertyValue("--ar") / sum));
    row.style.setProperty("--sum", sum);
    row.style.setProperty("--n", pieces.length);
});

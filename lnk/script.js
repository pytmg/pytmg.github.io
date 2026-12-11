// smooth open/close for every <details> on the page
// works in firefox, no css animation support needed

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const DURATION = 300;
const EASING = "ease";

document.querySelectorAll("details").forEach((details) => {
    const summary = details.querySelector(":scope > summary");
    if (!summary) return;

    // wrap everything after the summary in one div (the "mask")
    // this also catches loose text like the spotify line in playlists
    const body = document.createElement("div");
    body.className = "dd-body";
    while (summary.nextSibling) {
        body.appendChild(summary.nextSibling);
    }
    details.appendChild(body);

    let anim = null;
    let closing = false;

    // where is the height right now?
    function currentHeight() {
        if (anim) return body.getBoundingClientRect().height; // mid-animation
        return details.open ? body.scrollHeight : 0; // idle
    }

    function run(from, to, onDone) {
        if (anim) anim.cancel();
        body.style.overflow = "hidden";
        const a = body.animate(
            { height: [from + "px", to + "px"] },
            // fill forwards = hold the last frame until we finish our own changes
            { duration: DURATION, easing: EASING, fill: "forwards" }
        );
        anim = a;
        a.onfinish = () => {
            onDone(); // change [open] first...
            a.cancel(); // ...then release the held frame, so nothing flashes
            if (anim === a) anim = null;
            body.style.overflow = "";
        };
    }

    summary.addEventListener("click", (e) => {
        // stop the browser's instant toggle, we do it ourselves
        e.preventDefault();

        if (reduceMotion.matches) {
            details.open = !details.open;
            return;
        }

        const current = currentHeight();
        const isOpen = details.open && !closing;

        if (isOpen) {
            // close: shrink to 0, only remove [open] at the very end
            closing = true;
            run(current, 0, () => {
                details.open = false;
                closing = false;
            });
        } else {
            // open: set [open] first so it can be measured, then grow
            closing = false;
            details.open = true;
            run(current, body.scrollHeight, () => {});
        }
    });
});
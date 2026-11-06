const projectContainer = document.querySelector(".project-container");
const isMobile = window.matchMedia("(max-width: 767px)");

let currentScroll = 0;
let targetScroll = 0;

function setPageHeight() {
    // Mobile scrolls natively, so the page keeps its own height.
    document.body.style.height = isMobile.matches ? "" : `${projectContainer.scrollHeight}px`;
}

function smoothScroll() {
    targetScroll = window.scrollY;

    if (isMobile.matches) {
        currentScroll = targetScroll;
        projectContainer.style.transform = "";
    } else {
        currentScroll += (targetScroll - currentScroll) * 0.065;
        projectContainer.style.transform = `translateY(${-currentScroll}px)`;
    }

    requestAnimationFrame(smoothScroll);
}

setPageHeight();
smoothScroll();

window.addEventListener("load", setPageHeight);
window.addEventListener("resize", setPageHeight);

const resizeObserver = new ResizeObserver(() => {
    setPageHeight();
});

resizeObserver.observe(projectContainer);

// Mobile menu: full-screen black overlay
const nav = document.querySelector(".nav");
const navMenu = document.querySelector(".nav-menu");

if (navMenu) {
    const setMenu = (open) => {
        nav.classList.toggle("is-open", open);
        navMenu.textContent = open ? "close" : "menu";
        navMenu.setAttribute("aria-expanded", open);
        document.body.style.overflow = open ? "hidden" : "";
    };

    navMenu.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));

    nav.querySelectorAll(".nav-links a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
    });
}

const footer = document.querySelector(".project-footer");

const footerImages = Array.from(
    document.querySelectorAll(".footer-project-image")
);

let footerImageIndex = 0;
let lastImageTime = 0;
let footerActive = false;

let targetX = 50;
let targetY = 55;
let currentX = 50;
let currentY = 55;

const stackPositions = [
    { x: 0, y: 0, rotation: 0, scale: 1 },
    { x: -16, y: -10, rotation: -3, scale: 0.96 },
    { x: 18, y: -18, rotation: 3, scale: 0.92 },
    { x: -8, y: -28, rotation: -5, scale: 0.88 }
];

function updateFooterStack() {
    if (!footerActive) {
        return;
    }

    footerImages.forEach((image) => {
        image.classList.remove("is-visible");
        image.style.zIndex = 0;
    });

    for (let layer = 0; layer < stackPositions.length; layer++) {
        const imageIndex =
            (footerImageIndex - layer + footerImages.length) %
            footerImages.length;

        const image = footerImages[imageIndex];
        const position = stackPositions[layer];

        image.style.left = `calc(${currentX}% + ${position.x}px)`;
        image.style.top = `calc(${currentY}% + ${position.y}px)`;

        image.style.transform = `
            translate(-50%, -50%)
            scale(${position.scale})
            rotate(${position.rotation}deg)
        `;

        image.style.zIndex = stackPositions.length - layer;
        image.classList.add("is-visible");
    }
}

function animateFooterStack() {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;

    updateFooterStack();

    requestAnimationFrame(animateFooterStack);
}

footer.addEventListener("pointermove", (event) => {
    if (isMobile.matches) return; // mobile loops on its own

    const bounds = footer.getBoundingClientRect();

    const pointerX = event.clientX - bounds.left;
    const pointerY = event.clientY - bounds.top;

    if (pointerY < 70) {
        return;
    }

    footerActive = true;

    targetX = (pointerX / bounds.width) * 100;
    targetY = (pointerY / bounds.height) * 100;

    const now = Date.now();

    if (now - lastImageTime > 150) {
        footerImageIndex =
            (footerImageIndex + 1) % footerImages.length;

        lastImageTime = now;
    }
});

footer.addEventListener("pointerleave", () => {
    if (isMobile.matches) return; // mobile loops on its own

    footerActive = false;

    footerImages.forEach((image) => {
        image.classList.remove("is-visible");
    });
});

animateFooterStack();

// Mobile: no hover, so the footer images loop on their own in one spot
if (isMobile.matches) {
    let footerLoop = null;

    const startFooterLoop = () => {
        if (footerLoop) return;

        footerActive = true;
        targetX = currentX = 50; // centre of the stage
        targetY = currentY = 50;

        footerLoop = setInterval(() => {
            footerImageIndex = (footerImageIndex + 1) % footerImages.length;
        }, 160); // time between images
    };

    const stopFooterLoop = () => {
        clearInterval(footerLoop);
        footerLoop = null;
        footerActive = false;
        footerImages.forEach((image) => image.classList.remove("is-visible"));
    };

    new IntersectionObserver((entries) => {
        entries[0].isIntersecting ? startFooterLoop() : stopFooterLoop();
    }, { threshold: 0.2 }).observe(footer);
}

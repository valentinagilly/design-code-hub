const projects = document.querySelectorAll(".project");
const projectDots = document.querySelectorAll(".project-dot");

let currentProject = 0;

function showProject(index) {
    projects[currentProject].classList.remove("active");
    projectDots[currentProject].classList.remove("active");

    currentProject = index;

    projects[currentProject].classList.add("active");
    projectDots[currentProject].classList.add("active");
}

function nextProject() {
    const nextIndex = (currentProject + 1) % projects.length;
    showProject(nextIndex);
}

let projectInterval = setInterval(nextProject, 4000);

projectDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        clearInterval(projectInterval);

        showProject(index);

        projectInterval = setInterval(nextProject, 4000);
    });
});

const hero = document.querySelector(".hero");
let touchX = 0;
let touchY = 0;

hero.addEventListener("touchstart", (event) => {
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
}, { passive: true });

hero.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - touchX;
    const dy = event.changedTouches[0].clientY - touchY;

    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return; // a tap or a vertical scroll

    clearInterval(projectInterval);
    showProject((currentProject + (dx < 0 ? 1 : -1) + projects.length) % projects.length);
    projectInterval = setInterval(nextProject, 4000);
}, { passive: true });

const homeContainer = document.querySelector(".home-container");
const isMobileScroll = window.matchMedia("(max-width: 767px)");

let currentScroll = 0;
let targetScroll = 0;

function setPageHeight() {
    // Mobile scrolls natively, so the page keeps its own height.
    document.body.style.height = isMobileScroll.matches ? "" : `${homeContainer.scrollHeight}px`;
}

function smoothScroll() {
    targetScroll = window.scrollY;

    if (isMobileScroll.matches) {
        currentScroll = targetScroll;
        homeContainer.style.transform = "";
    } else {
        currentScroll += (targetScroll - currentScroll) * 0.16;
        homeContainer.style.transform = `translateY(${-currentScroll}px)`;
    }

    requestAnimationFrame(smoothScroll);
}

setPageHeight();
smoothScroll();

window.addEventListener("resize", setPageHeight);

const cribViewer = document.querySelector(".crib-viewer");
if (cribViewer) {
    const crib = mountCribRoom(cribViewer);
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

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");
        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        const targetY =
            target.getBoundingClientRect().top +
            currentScroll;

        window.scrollTo({
            top: targetY,
            behavior: "smooth"
        });
    });
});

function animateFooterStack() {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;

    updateFooterStack();

    requestAnimationFrame(animateFooterStack);
}
footer.addEventListener("pointermove", (event) => {
    if (isMobileScroll.matches) return; // mobile loops on its own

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
    if (isMobileScroll.matches) return; // mobile loops on its own

    footerActive = false;

    footerImages.forEach((image) => {
        image.classList.remove("is-visible");
    });
});

animateFooterStack();

// Mobile: no hover, so the footer images loop on their own in one spot
if (isMobileScroll.matches) {
    let footerLoop = null;

    const startFooterLoop = () => {
        if (footerLoop) return;

        footerActive = true;
        targetX = currentX = 50; // centre of the stage
        targetY = currentY = 50;

        footerLoop = setInterval(() => {
            footerImageIndex = (footerImageIndex + 1) % footerImages.length;
        }, 250); // time between images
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

// Mobile only (≤767px): work accordion, and videos autoplay while on screen.
if (window.matchMedia("(max-width: 767px)").matches) {
    const workItems = document.querySelectorAll(".work-item");
    if (workItems[0]) workItems[0].classList.add("is-open");

    workItems.forEach((item) => {
        const link = item.querySelector(".work-item-link");
        if (!link) return;

        link.addEventListener("click", (event) => {
            // Open preview (image + summary) → go to the project
            if (item.classList.contains("is-open") && event.target.closest(".work-preview")) return;

            // Title or subtitle → open / close, keeping the tapped title where it is on screen
            event.preventDefault();
            const opening = !item.classList.contains("is-open");
            const before = item.getBoundingClientRect().top;

            workItems.forEach((other) => other.classList.toggle("is-open", opening && other === item));

            const start = performance.now();
            const hold = (now) => {
                const drift = item.getBoundingClientRect().top - before;
                if (Math.abs(drift) > 0.5) window.scrollBy({ top: drift, behavior: "instant" });
                if (now - start < 560) requestAnimationFrame(hold);
            };
            requestAnimationFrame(hold);
        });
    });

    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) video.play().catch(() => {});
            else video.pause();
        });
    }, { threshold: 0.1 });

    document.querySelectorAll("video").forEach((video) => {
        video.muted = true;
        video.playsInline = true;
        videoObserver.observe(video);
    });
}

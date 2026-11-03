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

const homeContainer = document.querySelector(".home-container");

let currentScroll = 0;
let targetScroll = 0;

function setPageHeight() {
    document.body.style.height = `${homeContainer.scrollHeight}px`;
}

function smoothScroll() {
    targetScroll = window.scrollY;

    currentScroll += (targetScroll - currentScroll) * 0.16;

    homeContainer.style.transform = `translateY(${-currentScroll}px)`;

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
    footerActive = false;

    footerImages.forEach((image) => {
        image.classList.remove("is-visible");
    });
});

animateFooterStack();

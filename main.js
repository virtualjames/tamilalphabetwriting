console.log("Tamil Alphabet App Initialized");

const appContainer = document.getElementById('app-container');
const zoomContainer = document.getElementById('zoom-container');
const alphabetImage = document.getElementById('alphabet-image');
const canvas = document.getElementById('tracing-canvas');
const ctx = canvas.getContext('2d');
const instructionText = document.getElementById('instruction-text');

let isZoomed = false;
let zoomStartTime = 0;

alphabetImage.onload = () => {
    console.log("Image loaded", alphabetImage.width, alphabetImage.height);
    resizeCanvas();
};

window.addEventListener('resize', resizeCanvas);

function resizeCanvas() {
    // Use the image's natural resolution for the canvas to ensure high quality
    // especially when zoomed in.
    canvas.width = alphabetImage.naturalWidth;
    canvas.height = alphabetImage.naturalHeight;
}

// Interaction Logic
zoomContainer.addEventListener('click', handleTap);

function handleTap(e) {
    if (isZoomed) return;

    // Get click coordinates relative to the image
    const rect = zoomContainer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    zoomToPoint(x, y);
}

function zoomToPoint(x, y) {
    isZoomed = true;
    zoomStartTime = Date.now();
    appContainer.classList.add('zoomed-in');
    canvas.classList.add('active');
    instructionText.innerText = "Trace the letter! Double tap to go back.";
    instructionText.style.opacity = 1;

    // Calculate transform origin or translation
    // We want to center the clicked point.
    // Scale factor: 6x based on user feedback
    const scale = 6;

    // The container center
    const containerCenterW = appContainer.clientWidth / 2;
    const containerCenterH = appContainer.clientHeight / 2;

    // We want the point (x,y) to be at (containerCenterW, containerCenterH) after transform.
    // Transform is: translate(tx, ty) scale(s)
    // NewX = x * s + tx
    // We want NewX = containerCenterW
    // tx = containerCenterW - x * s

    const tx = containerCenterW - x * scale;
    const ty = containerCenterH - y * scale;

    zoomContainer.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
}

// Double tap to reset
let lastTap = 0;
appContainer.addEventListener('touchend', function (e) {
    const currentTime = new Date().getTime();
    const tapLength = currentTime - lastTap;
    if (tapLength < 500 && tapLength > 0) {
        resetZoom();
        e.preventDefault();
    }
    lastTap = currentTime;
});

// Also support double click for desktop testing
appContainer.addEventListener('dblclick', resetZoom);

function resetZoom() {
    if (!isZoomed) return;
    // Prevent resetting if we just zoomed in (within 500ms)
    if (Date.now() - zoomStartTime < 500) return;

    isZoomed = false;
    appContainer.classList.remove('zoomed-in');
    canvas.classList.remove('active');
    zoomContainer.style.transform = `translate(0px, 0px) scale(1)`;
    instructionText.innerText = "Tap a letter to practice";

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Tracing Logic
let isDrawing = false;

function startDraw(e) {
    if (!isZoomed) return;
    isDrawing = true;

    // Initialize path but don't draw yet to avoid dots on tap/double-tap
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if (e.type.includes('touch')) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    ctx.beginPath();
    ctx.moveTo(x, y);
}

function endDraw() {
    isDrawing = false;
    ctx.beginPath(); // Reset path
}

function draw(e) {
    if (!isDrawing) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if (e.type.includes('touch')) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    // Map client coordinates to canvas coordinates
    // The rect is the *displayed* size (scaled and translated).
    // x_canvas = (clientX - rect.left) * (canvas.width / rect.width)

    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    // Use a very thin line width - 0.5 for ultra-thin tracing on high-res canvas
    ctx.lineWidth = 0.5;
    ctx.lineCap = 'butt'; // Use butt instead of round for thinner appearance
    ctx.strokeStyle = '#ff0000'; // Contrast color

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

// Event Listeners for Drawing
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mouseup', endDraw);
canvas.addEventListener('mousemove', draw);

canvas.addEventListener('touchstart', (e) => {
    // Prevent scrolling when drawing
    if (isZoomed) e.preventDefault();
    startDraw(e);
});
canvas.addEventListener('touchend', endDraw);
canvas.addEventListener('touchmove', (e) => {
    if (isZoomed) e.preventDefault();
    draw(e);
});

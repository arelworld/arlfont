const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const textInput = document.getElementById('textInput');
const fontSizeInput = document.getElementById('fontSize');
const textAlignInput = document.getElementById('textAlign');
const lineHeightInput = document.getElementById('lineHeight');

const colorMode = document.getElementById('colorMode');
const singleColor = document.getElementById('singleColor');
const gradientColor = document.getElementById('gradientColor');
const paletteInput = document.getElementById('paletteInput');

const bgMode = document.getElementById('bgMode');
const bgColor = document.getElementById('bgColor');

const qualityInput = document.getElementById('quality');

/* COLOR */
function getColor(i, total) {
    if (colorMode.value === "single") return singleColor.value;

    if (colorMode.value === "gradient") {
        const start = hexToRgb(singleColor.value);
        const end = hexToRgb(gradientColor.value);
        const ratio = i / total;

        return `rgb(
            ${start.r + (end.r - start.r) * ratio},
            ${start.g + (end.g - start.g) * ratio},
            ${start.b + (end.b - start.b) * ratio}
        )`;
    }

    if (colorMode.value === "palette") {
        const colors = paletteInput.value.split(',');
        return colors[Math.floor(Math.random() * colors.length)] || "#000";
    }

    return `hsl(${Math.random()*360},90%,40%)`;
}

function hexToRgb(hex) {
    const bigint = parseInt(hex.slice(1), 16);
    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
    };
}

/* DRAW */
function draw() {
    const lines = textInput.value.split('\n');
    const size = parseInt(fontSizeInput.value);
    const lineHeight = size * parseFloat(lineHeightInput.value);
    const scale = parseInt(qualityInput.value);

    ctx.font = `${size * scale}px MyCustomFont`;

    let maxWidth = 0;

    lines.forEach(line => {
        const w = ctx.measureText(line).width;
        if (w > maxWidth) maxWidth = w;
    });

    const padding = 40 * scale;

    canvas.width = maxWidth + padding * 2;
    canvas.height = (lines.length * lineHeight * scale) + padding * 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${size * scale}px MyCustomFont`;
    ctx.textBaseline = "middle";

    /* BACKGROUND */
    if (bgMode.value === "color") {
        ctx.fillStyle = bgColor.value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    lines.forEach((line, i) => {
        let x = padding;

        if (textAlignInput.value === "center")
            x = (canvas.width - ctx.measureText(line).width) / 2;

        if (textAlignInput.value === "right")
            x = canvas.width - ctx.measureText(line).width - padding;

        let y = padding + (i * lineHeight * scale) + (size * scale / 2);

        let index = 0;

        for (const char of line) {
            ctx.fillStyle = getColor(index, line.length);
            ctx.fillText(char, x, y);
            x += ctx.measureText(char).width;
            index++;
        }
    });
}

/* DOWNLOAD */
function downloadImage() {
    const link = document.createElement('a');
    link.download = "arl-font.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
}

/* LIVE UPDATE */
document.querySelectorAll("input, textarea, select")
.forEach(el => el.addEventListener("input", draw));

document.fonts.ready.then(draw);

const COLORS = [
    '#7c6dfa', '#fa6d9a', '#4dffc3', '#ffd166',
    '#06d6a0', '#ef476f', '#118ab2', '#ffd60a',
    '#f72585', '#4cc9f0'
];

function drawDetections(canvas, imageSrc, detections, imageSize) {
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = function () {
        const scaleX = canvas.width / imageSize.width;
        const scaleY = canvas.height / imageSize.height;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        detections.forEach((det, i) => {
            const color = COLORS[i % COLORS.length];
            const box = det.box;

            const x = box.xmin * scaleX;
            const y = box.ymin * scaleY;
            const w = (box.xmax - box.xmin) * scaleX;
            const h = (box.ymax - box.ymin) * scaleY;

            // Box border
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x, y, w, h);

            // Label background
            const label = `${det.label} ${det.score}%`;
            ctx.font = 'bold 13px Segoe UI';
            const textWidth = ctx.measureText(label).width;
            const labelH = 22;
            const labelY = y > labelH ? y - labelH : y + h;

            ctx.fillStyle = color;
            ctx.fillRect(x, labelY, textWidth + 12, labelH);

            // Label text
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, x + 6, labelY + 15);
        });
    };

    img.src = imageSrc;
}
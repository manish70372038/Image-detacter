const imageInput = document.getElementById('imageInput');
const uploadZone = document.getElementById('uploadZone');
const previewSection = document.getElementById('previewSection');
const canvas = document.getElementById('detectionCanvas');
const detectBtn = document.getElementById('detectBtn');
const resultsSection = document.getElementById('resultsSection');
const loading = document.getElementById('loading');

let currentImageSrc = null;
let currentImageSize = null;

uploadZone.addEventListener('dragover', e => {
    e.preventDefault();
    uploadZone.style.borderColor = '#7c6dfa';
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = '';
});

uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    uploadZone.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) loadImage(file);
});

imageInput.addEventListener('change', function () {
    if (this.files[0]) loadImage(this.files[0]);
});

function loadImage(file) {
    const reader = new FileReader();
    reader.onload = function (e) {
        currentImageSrc = e.target.result;
        document.getElementById('fileName').textContent = file.name;

        const img = new Image();
        img.onload = function () {
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
        };
        img.src = currentImageSrc;

        uploadZone.style.display = 'none';
        previewSection.style.display = 'block';
        detectBtn.style.display = 'block';
        resultsSection.style.display = 'none';
    };
    reader.readAsDataURL(file);
}

async function detectObjects() {
    const file = imageInput.files[0];
    if (!file) return;

    loading.style.display = 'block';
    detectBtn.style.display = 'none';
    resultsSection.style.display = 'none';

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch('/detect', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        loading.style.display = 'none';

        if (data.error) {
            alert('Error: ' + data.error);
            detectBtn.style.display = 'block';
            return;
        }

        currentImageSize = data.image_size;
        showResults(data.detections);
        drawDetections(canvas, currentImageSrc, data.detections, data.image_size);

    } catch (err) {
        loading.style.display = 'none';
        detectBtn.style.display = 'block';
        alert('Kuch gadbad ho gayi, dobara try karo');
    }
}

function showResults(detections) {
    const list = document.getElementById('resultList');
    list.innerHTML = '';

    document.getElementById('resultsCount').textContent =
        detections.length + ' objects found';

    if (detections.length === 0) {
        list.innerHTML = '<div class="no-detections">Koi object detect nahi hua — doosri image try karo</div>';
        resultsSection.style.display = 'block';
        detectBtn.style.display = 'block';
        return;
    }

    const COLORS = [
        '#7c6dfa', '#fa6d9a', '#4dffc3', '#ffd166',
        '#06d6a0', '#ef476f', '#118ab2', '#ffd60a'
    ];

    detections.forEach((det, i) => {
        const color = COLORS[i % COLORS.length];
        const div = document.createElement('div');
        div.className = 'result-item' + (i === 0 ? ' top' : '');
        div.innerHTML = `
            <div class="result-label">
                <div class="color-dot" style="background:${color}"></div>
                ${det.label}
            </div>
            <div class="result-score">${det.score}%</div>
        `;
        list.appendChild(div);
    });

    resultsSection.style.display = 'block';
    detectBtn.style.display = 'block';
    detectBtn.textContent = 'Dobara Detect Karo';
}
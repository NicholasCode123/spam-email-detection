const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const uploadText = document.getElementById('uploadText');
const fileInfo = document.getElementById('fileInfo');
const uploadBtn = document.getElementById('uploadBtn');
const resultBox = document.getElementById('resultBox');
const resultText = document.getElementById('resultText');


dropZone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    handleFileSelected(e.target.files[0]);
});


dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files; 
        handleFileSelected(e.dataTransfer.files[0]);
    }
});

function handleFileSelected(file) {
    if (!file) return;

    if (!file.name.endsWith('.eml')) {
        alert('Mohon pilih file dengan ekstensi .eml saja!');
        fileInput.value = ''; 
        return;
    }


    fileInfo.innerText = `📄 ${file.name}`;
    fileInfo.classList.remove('hidden');
    uploadText.classList.add('hidden');
    uploadBtn.classList.remove('hidden'); 
    resultBox.className = 'hidden'; 
}

uploadBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return;

    resultBox.className = 'hidden';
    resultText.innerText = 'Sedang Menganalisis File...';
    resultBox.style.backgroundColor = '#f1f5f9';
    resultBox.style.color = '#475569';
    resultBox.style.border = 'none';
    resultBox.classList.remove('hidden');

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData 
        });

        const data = await response.json();

        if (response.ok) {
            resultText.innerText = data.prediction;
       
            if (data.prediction === "Spam") {
                resultBox.className = 'spam';
            } else {
                resultBox.className = 'not-spam';
            }
        } else {
            resultText.innerText = "Error: " + data.error;
            resultBox.className = '';
        }
    } catch (error) {
        console.error('Error:', error);
        resultText.innerText = "Terjadi kegagalan sistem koneksi.";
        resultBox.className = '';
    }
});
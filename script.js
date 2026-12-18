document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const convertButton = document.getElementById('convertButton');
    const progressBar = document.querySelector('.progress');
    const resultDiv = document.getElementById('result');
    const musicLink = document.getElementById('musicLink');
    const copyButton = document.getElementById('copyButton');
    const newConvertButton = document.getElementById('newConvertButton');
    
    const baseURL = 'https://sirenpedia.site/converter/'; //Domain Link
    
    convertButton.disabled = true;
    convertButton.classList.add('disabled');
    
    fileInput.addEventListener('change', function() {
        if (fileInput.files.length > 0) {
            convertButton.disabled = false;
            convertButton.classList.remove('disabled');
            
            const fileName = fileInput.files[0].name;
            document.querySelector('.file-btn').textContent = fileName.length > 20 
                ? fileName.substring(0, 17) + '...' 
                : fileName;
        } else {
            convertButton.disabled = true;
            convertButton.classList.add('disabled');
            document.querySelector('.file-btn').textContent = 'Pilih MP3';
        }
    });
    
    convertButton.addEventListener('click', function() {
        if (fileInput.files.length === 0) {
            showNotification('Silakan pilih file MP3 terlebih dahulu!', 'error');
            return;
        }
        
        uploadFile();
    });
    
    copyButton.addEventListener('click', function() {
        navigator.clipboard.writeText(musicLink.href).then(() => {
            showNotification('Link berhasil disalin!', 'success');
        }).catch(err => {
            showNotification('Gagal menyalin: ' + err, 'error');
        });
    });
    
    newConvertButton.addEventListener('click', function() {
        resetForm();
    });
    
    function uploadFile() {
        const file = fileInput.files[0];
        
        // Validasi file size dan type
        if (file.size > 20 * 1024 * 1024) { // 20MB
            showNotification('Ukuran file terlalu besar (maksimal 20MB)', 'error');
            return;
        }
        
        if (!file.type.includes('audio/')) {
            showNotification('Hanya file audio yang diizinkan', 'error');
            return;
        }
        
        const formData = new FormData();
        formData.append('audio', file);
        
        convertButton.style.display = 'none';
        progressBar.style.width = '0%';
        
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', function(e) {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressBar.style.width = percentComplete + '%';
            }
        });
        
        xhr.addEventListener('load', function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    
                    if (response.error) {
                        showNotification('Error: ' + response.error, 'error');
                        resetForm();
                        return;
                    }
                    
                    setTimeout(() => {
                        const fileURL = baseURL + response.fileCode;
                        musicLink.href = fileURL;
                        musicLink.textContent = fileURL;
                        resultDiv.classList.remove('hidden');
                        showNotification('Konversi berhasil!', 'success');
                    }, 500);
                } catch (e) {
                    showNotification('Gagal memproses respons server: ' + e.message, 'error');
                    console.error('Server response:', xhr.responseText);
                    resetForm();
                }
            } else {
                try {
                    const errorData = JSON.parse(xhr.responseText);
                    showNotification('Error: ' + (errorData.error || xhr.statusText), 'error');
                } catch (e) {
                    showNotification('Gagal mengunggah file: ' + xhr.statusText, 'error');
                    console.error('Server response:', xhr.responseText);
                }
                resetForm();
            }
        });
        
        xhr.addEventListener('error', function() {
            showNotification('Terjadi kesalahan jaringan', 'error');
            resetForm();
        });
        
        // Perbaikan pada endpoint URL
        xhr.open('POST', 'upload-audio.php', true);
        xhr.send(formData);
    }
    
    function resetForm() {
        resultDiv.classList.add('hidden');
        fileInput.value = '';
        progressBar.style.width = '0%';
        convertButton.style.display = 'inline-block';
        convertButton.disabled = true;
        convertButton.classList.add('disabled');
        document.querySelector('.file-btn').textContent = 'Pilih MP3';
    }
    
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = 'notification ' + type;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
});
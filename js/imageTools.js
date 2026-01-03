/**
 * ConvertEase - Image Tools
 * Image compression and format conversion tools
 */

const ImageTools = {
    /**
     * Image Compressor Tool
     * Compress images with adjustable quality
     */
    compressor(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Image Compressor</h1>
                    <p>Reduce image file size while maintaining quality</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload Image</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Supports JPG, PNG, WEBP, GIF (Max 10MB)</div>
                        <input type="file" id="imageInput" class="file-input" accept="image/*">
                    </div>
                </div>
                
                <div id="compressorControls" style="display: none;">
                    <div class="form-group">
                        <label class="form-label">Compression Quality: <span id="qualityValue">80</span>%</label>
                        <div class="slider-container">
                            <input type="range" id="qualitySlider" class="slider" min="10" max="100" value="80">
                        </div>
                    </div>
                    
                    <div class="preview-container">
                        <div class="preview-box">
                            <h3>Original</h3>
                            <div id="originalPreview" class="preview-placeholder">No image selected</div>
                            <div id="originalSize" class="stat-label" style="margin-top: 1rem;"></div>
                        </div>
                        <div class="preview-box">
                            <h3>Compressed</h3>
                            <div id="compressedPreview" class="preview-placeholder">Compress to see preview</div>
                            <div id="compressedSize" class="stat-label" style="margin-top: 1rem;"></div>
                        </div>
                    </div>
                    
                    <div class="btn-group">
                        <button id="compressBtn" class="btn btn-primary">Compress Image</button>
                        <button id="downloadBtn" class="btn btn-secondary" style="display: none;">Download Compressed Image</button>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const imageInput = document.getElementById('imageInput');
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        const compressorControls = document.getElementById('compressorControls');
        const originalPreview = document.getElementById('originalPreview');
        const compressedPreview = document.getElementById('compressedPreview');
        const originalSize = document.getElementById('originalSize');
        const compressedSize = document.getElementById('compressedSize');
        const compressBtn = document.getElementById('compressBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let currentImage = null;
        let compressedBlob = null;
        let originalFile = null;
        
        // File upload handlers
        uploadArea.addEventListener('click', () => imageInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFileSelect(files[0]);
        });
        
        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        // Quality slider
        qualitySlider.addEventListener('input', (e) => {
            qualityValue.textContent = e.target.value;
        });
        
        // Compress button
        compressBtn.addEventListener('click', compressImage);
        
        // Download button
        downloadBtn.addEventListener('click', () => {
            if (compressedBlob && originalFile) {
                const extension = FileUtils.getFileExtension(originalFile.name);
                const filename = originalFile.name.replace(/\.[^/.]+$/, '') + '_compressed.' + extension;
                DownloadUtils.downloadBlob(compressedBlob, filename);
            }
        });
        
        /**
         * Handle file selection
         */
        async function handleFileSelect(file) {
            if (!FileUtils.isValidImage(file)) {
                showMessage('Please select a valid image file (JPG, PNG, WEBP, GIF)', 'error', container);
                return;
            }
            
            if (!FileUtils.isValidFileSize(file, 10)) {
                showMessage('File size must be less than 10MB', 'error', container);
                return;
            }
            
            originalFile = file;
            
            try {
                currentImage = await ImageUtils.loadImage(file);
                originalSize.textContent = `Size: ${FileUtils.formatFileSize(file.size)}`;
                
                // Show original preview
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.className = 'preview-image';
                originalPreview.innerHTML = '';
                originalPreview.appendChild(img);
                
                compressorControls.style.display = 'block';
                compressedPreview.innerHTML = '<div class="preview-placeholder">Click "Compress Image" to see result</div>';
                compressedSize.textContent = '';
                downloadBtn.style.display = 'none';
            } catch (error) {
                showMessage('Error loading image: ' + error.message, 'error', container);
            }
        }
        
        /**
         * Compress image
         */
        async function compressImage() {
            if (!currentImage) return;
            
            compressBtn.disabled = true;
            compressBtn.innerHTML = '<span class="loading"></span> Compressing...';
            
            try {
                const quality = qualitySlider.value / 100;
                const format = originalFile.type || 'image/jpeg';
                
                compressedBlob = await ImageUtils.compressImage(currentImage, quality, format);
                
                // Show compressed preview
                const img = document.createElement('img');
                img.src = URL.createObjectURL(compressedBlob);
                img.className = 'preview-image';
                compressedPreview.innerHTML = '';
                compressedPreview.appendChild(img);
                
                compressedSize.textContent = `Size: ${FileUtils.formatFileSize(compressedBlob.size)}`;
                
                const reduction = ((1 - compressedBlob.size / originalFile.size) * 100).toFixed(1);
                compressedSize.textContent += ` (${reduction}% smaller)`;
                
                downloadBtn.style.display = 'inline-block';
                showMessage('Image compressed successfully!', 'success', container);
            } catch (error) {
                showMessage('Error compressing image: ' + error.message, 'error', container);
            } finally {
                compressBtn.disabled = false;
                compressBtn.textContent = 'Compress Image';
            }
        }
    },
    
    /**
     * JPG to PNG Converter
     */
    'jpg-to-png'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>JPG to PNG Converter</h1>
                    <p>Convert JPG/JPEG images to PNG format</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload JPG Image</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Supports JPG, JPEG files (Max 10MB)</div>
                        <input type="file" id="imageInput" class="file-input" accept="image/jpeg,image/jpg">
                    </div>
                </div>
                
                <div id="previewSection" style="display: none;">
                    <div class="preview-container">
                        <div class="preview-box">
                            <h3>Original (JPG)</h3>
                            <div id="originalPreview"></div>
                        </div>
                        <div class="preview-box">
                            <h3>Converted (PNG)</h3>
                            <div id="convertedPreview" class="preview-placeholder">Click convert to see result</div>
                        </div>
                    </div>
                    
                    <div class="btn-group">
                        <button id="convertBtn" class="btn btn-primary">Convert to PNG</button>
                        <button id="downloadBtn" class="btn btn-secondary" style="display: none;">Download PNG</button>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const imageInput = document.getElementById('imageInput');
        const previewSection = document.getElementById('previewSection');
        const originalPreview = document.getElementById('originalPreview');
        const convertedPreview = document.getElementById('convertedPreview');
        const convertBtn = document.getElementById('convertBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let currentImage = null;
        let convertedBlob = null;
        let originalFile = null;
        
        uploadArea.addEventListener('click', () => imageInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFileSelect(files[0]);
        });
        
        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        convertBtn.addEventListener('click', convertToPNG);
        downloadBtn.addEventListener('click', () => {
            if (convertedBlob && originalFile) {
                const filename = originalFile.name.replace(/\.[^/.]+$/, '') + '.png';
                DownloadUtils.downloadBlob(convertedBlob, filename);
            }
        });
        
        async function handleFileSelect(file) {
            if (!file.type.includes('jpeg') && !file.type.includes('jpg')) {
                showMessage('Please select a JPG/JPEG image file', 'error', container);
                return;
            }
            
            if (!FileUtils.isValidFileSize(file, 10)) {
                showMessage('File size must be less than 10MB', 'error', container);
                return;
            }
            
            originalFile = file;
            
            try {
                currentImage = await ImageUtils.loadImage(file);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.className = 'preview-image';
                originalPreview.innerHTML = '';
                originalPreview.appendChild(img);
                
                previewSection.style.display = 'block';
                convertedPreview.innerHTML = '<div class="preview-placeholder">Click "Convert to PNG" to see result</div>';
                downloadBtn.style.display = 'none';
            } catch (error) {
                showMessage('Error loading image: ' + error.message, 'error', container);
            }
        }
        
        async function convertToPNG() {
            if (!currentImage) return;
            
            convertBtn.disabled = true;
            convertBtn.innerHTML = '<span class="loading"></span> Converting...';
            
            try {
                convertedBlob = await ImageUtils.convertImageFormat(currentImage, 'image/png', 1.0);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(convertedBlob);
                img.className = 'preview-image';
                convertedPreview.innerHTML = '';
                convertedPreview.appendChild(img);
                
                downloadBtn.style.display = 'inline-block';
                showMessage('Image converted to PNG successfully!', 'success', container);
            } catch (error) {
                showMessage('Error converting image: ' + error.message, 'error', container);
            } finally {
                convertBtn.disabled = false;
                convertBtn.textContent = 'Convert to PNG';
            }
        }
    },
    
    /**
     * PNG to JPG Converter
     */
    'png-to-jpg'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>PNG to JPG Converter</h1>
                    <p>Convert PNG images to JPG format</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload PNG Image</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Supports PNG files (Max 10MB)</div>
                        <input type="file" id="imageInput" class="file-input" accept="image/png">
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">JPG Quality</label>
                    <div class="slider-container">
                        <input type="range" id="qualitySlider" class="slider" min="50" max="100" value="90">
                        <div class="slider-value">Quality: <span id="qualityValue">90</span>%</div>
                    </div>
                </div>
                
                <div id="previewSection" style="display: none;">
                    <div class="preview-container">
                        <div class="preview-box">
                            <h3>Original (PNG)</h3>
                            <div id="originalPreview"></div>
                        </div>
                        <div class="preview-box">
                            <h3>Converted (JPG)</h3>
                            <div id="convertedPreview" class="preview-placeholder">Click convert to see result</div>
                        </div>
                    </div>
                    
                    <div class="btn-group">
                        <button id="convertBtn" class="btn btn-primary">Convert to JPG</button>
                        <button id="downloadBtn" class="btn btn-secondary" style="display: none;">Download JPG</button>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const imageInput = document.getElementById('imageInput');
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        const previewSection = document.getElementById('previewSection');
        const originalPreview = document.getElementById('originalPreview');
        const convertedPreview = document.getElementById('convertedPreview');
        const convertBtn = document.getElementById('convertBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let currentImage = null;
        let convertedBlob = null;
        let originalFile = null;
        
        uploadArea.addEventListener('click', () => imageInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFileSelect(files[0]);
        });
        
        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        qualitySlider.addEventListener('input', (e) => {
            qualityValue.textContent = e.target.value;
        });
        
        convertBtn.addEventListener('click', convertToJPG);
        downloadBtn.addEventListener('click', () => {
            if (convertedBlob && originalFile) {
                const filename = originalFile.name.replace(/\.[^/.]+$/, '') + '.jpg';
                DownloadUtils.downloadBlob(convertedBlob, filename);
            }
        });
        
        async function handleFileSelect(file) {
            if (file.type !== 'image/png') {
                showMessage('Please select a PNG image file', 'error', container);
                return;
            }
            
            if (!FileUtils.isValidFileSize(file, 10)) {
                showMessage('File size must be less than 10MB', 'error', container);
                return;
            }
            
            originalFile = file;
            
            try {
                currentImage = await ImageUtils.loadImage(file);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.className = 'preview-image';
                originalPreview.innerHTML = '';
                originalPreview.appendChild(img);
                
                previewSection.style.display = 'block';
                convertedPreview.innerHTML = '<div class="preview-placeholder">Click "Convert to JPG" to see result</div>';
                downloadBtn.style.display = 'none';
            } catch (error) {
                showMessage('Error loading image: ' + error.message, 'error', container);
            }
        }
        
        async function convertToJPG() {
            if (!currentImage) return;
            
            convertBtn.disabled = true;
            convertBtn.innerHTML = '<span class="loading"></span> Converting...';
            
            try {
                const quality = qualitySlider.value / 100;
                convertedBlob = await ImageUtils.convertImageFormat(currentImage, 'image/jpeg', quality);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(convertedBlob);
                img.className = 'preview-image';
                convertedPreview.innerHTML = '';
                convertedPreview.appendChild(img);
                
                downloadBtn.style.display = 'inline-block';
                showMessage('Image converted to JPG successfully!', 'success', container);
            } catch (error) {
                showMessage('Error converting image: ' + error.message, 'error', container);
            } finally {
                convertBtn.disabled = false;
                convertBtn.textContent = 'Convert to JPG';
            }
        }
    },
    
    /**
     * WEBP Converter
     */
    'webp-converter'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>WEBP Converter</h1>
                    <p>Convert images to modern WEBP format</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload Image</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Supports JPG, PNG, GIF (Max 10MB)</div>
                        <input type="file" id="imageInput" class="file-input" accept="image/*">
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">WEBP Quality</label>
                    <div class="slider-container">
                        <input type="range" id="qualitySlider" class="slider" min="50" max="100" value="90">
                        <div class="slider-value">Quality: <span id="qualityValue">90</span>%</div>
                    </div>
                </div>
                
                <div id="previewSection" style="display: none;">
                    <div class="preview-container">
                        <div class="preview-box">
                            <h3>Original</h3>
                            <div id="originalPreview"></div>
                        </div>
                        <div class="preview-box">
                            <h3>Converted (WEBP)</h3>
                            <div id="convertedPreview" class="preview-placeholder">Click convert to see result</div>
                        </div>
                    </div>
                    
                    <div class="btn-group">
                        <button id="convertBtn" class="btn btn-primary">Convert to WEBP</button>
                        <button id="downloadBtn" class="btn btn-secondary" style="display: none;">Download WEBP</button>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const imageInput = document.getElementById('imageInput');
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        const previewSection = document.getElementById('previewSection');
        const originalPreview = document.getElementById('originalPreview');
        const convertedPreview = document.getElementById('convertedPreview');
        const convertBtn = document.getElementById('convertBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let currentImage = null;
        let convertedBlob = null;
        let originalFile = null;
        
        uploadArea.addEventListener('click', () => imageInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFileSelect(files[0]);
        });
        
        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        qualitySlider.addEventListener('input', (e) => {
            qualityValue.textContent = e.target.value;
        });
        
        convertBtn.addEventListener('click', convertToWEBP);
        downloadBtn.addEventListener('click', () => {
            if (convertedBlob && originalFile) {
                const filename = originalFile.name.replace(/\.[^/.]+$/, '') + '.webp';
                DownloadUtils.downloadBlob(convertedBlob, filename);
            }
        });
        
        async function handleFileSelect(file) {
            if (!FileUtils.isValidImage(file)) {
                showMessage('Please select a valid image file', 'error', container);
                return;
            }
            
            if (!FileUtils.isValidFileSize(file, 10)) {
                showMessage('File size must be less than 10MB', 'error', container);
                return;
            }
            
            originalFile = file;
            
            try {
                currentImage = await ImageUtils.loadImage(file);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.className = 'preview-image';
                originalPreview.innerHTML = '';
                originalPreview.appendChild(img);
                
                previewSection.style.display = 'block';
                convertedPreview.innerHTML = '<div class="preview-placeholder">Click "Convert to WEBP" to see result</div>';
                downloadBtn.style.display = 'none';
            } catch (error) {
                showMessage('Error loading image: ' + error.message, 'error', container);
            }
        }
        
        async function convertToWEBP() {
            if (!currentImage) return;
            
            convertBtn.disabled = true;
            convertBtn.innerHTML = '<span class="loading"></span> Converting...';
            
            try {
                const quality = qualitySlider.value / 100;
                convertedBlob = await ImageUtils.convertImageFormat(currentImage, 'image/webp', quality);
                
                const img = document.createElement('img');
                img.src = URL.createObjectURL(convertedBlob);
                img.className = 'preview-image';
                convertedPreview.innerHTML = '';
                convertedPreview.appendChild(img);
                
                downloadBtn.style.display = 'inline-block';
                showMessage('Image converted to WEBP successfully!', 'success', container);
            } catch (error) {
                showMessage('Error converting image: ' + error.message, 'error', container);
            } finally {
                convertBtn.disabled = false;
                convertBtn.textContent = 'Convert to WEBP';
            }
        }
    }
};


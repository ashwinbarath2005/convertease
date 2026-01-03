/**
 * ConvertEase - PDF Tools
 * PDF conversion and manipulation tools
 */

const PDFTools = {
    /**
     * PDF to Image Converter
     * Convert PDF pages to images using pdf.js
     */
    'pdf-to-image'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>PDF to Image</h1>
                    <p>Convert PDF pages to images (PNG format)</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload PDF File</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Supports PDF files (Max 10MB)</div>
                        <input type="file" id="pdfInput" class="file-input" accept="application/pdf">
                    </div>
                </div>
                
                <div id="pdfControls" style="display: none;">
                    <div class="form-group">
                        <label class="form-label">Select Page</label>
                        <select id="pageSelect" class="form-select">
                            <option value="">Loading pages...</option>
                        </select>
                    </div>
                    
                    <div class="preview-container">
                        <div class="preview-box" style="grid-column: 1 / -1;">
                            <h3>PDF Preview</h3>
                            <div id="pdfPreview" class="preview-placeholder">Select a page to preview</div>
                        </div>
                    </div>
                    
                    <div class="btn-group">
                        <button id="convertBtn" class="btn btn-primary">Convert Page to Image</button>
                        <button id="downloadBtn" class="btn btn-secondary" style="display: none;">Download Image</button>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const pdfInput = document.getElementById('pdfInput');
        const pdfControls = document.getElementById('pdfControls');
        const pageSelect = document.getElementById('pageSelect');
        const pdfPreview = document.getElementById('pdfPreview');
        const convertBtn = document.getElementById('convertBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let pdfDoc = null;
        let currentPage = 1;
        let pdfFile = null;
        
        // Set up pdf.js worker
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        
        uploadArea.addEventListener('click', () => pdfInput.click());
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
        
        pdfInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        pageSelect.addEventListener('change', (e) => {
            currentPage = parseInt(e.target.value);
            if (currentPage) {
                renderPage(currentPage);
            }
        });
        
        convertBtn.addEventListener('click', convertPageToImage);
        
        downloadBtn.addEventListener('click', () => {
            const canvas = pdfPreview.querySelector('canvas');
            if (canvas) {
                canvas.toBlob((blob) => {
                    if (blob && pdfFile) {
                        const filename = pdfFile.name.replace(/\.[^/.]+$/, '') + `_page${currentPage}.png`;
                        DownloadUtils.downloadBlob(blob, filename);
                    }
                }, 'image/png');
            }
        });
        
        /**
         * Handle PDF file selection
         */
        async function handleFileSelect(file) {
            if (!FileUtils.isValidPDF(file)) {
                showMessage('Please select a valid PDF file', 'error', container);
                return;
            }
            
            if (!FileUtils.isValidFileSize(file, 10)) {
                showMessage('File size must be less than 10MB', 'error', container);
                return;
            }
            
            pdfFile = file;
            
            try {
                if (typeof pdfjsLib === 'undefined') {
                    showMessage('PDF.js library not loaded. Please refresh the page.', 'error', container);
                    return;
                }
                
                const arrayBuffer = await file.arrayBuffer();
                pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                
                // Populate page selector
                pageSelect.innerHTML = '';
                for (let i = 1; i <= pdfDoc.numPages; i++) {
                    const option = document.createElement('option');
                    option.value = i;
                    option.textContent = `Page ${i}`;
                    pageSelect.appendChild(option);
                }
                
                currentPage = 1;
                pageSelect.value = '1';
                pdfControls.style.display = 'block';
                renderPage(1);
            } catch (error) {
                showMessage('Error loading PDF: ' + error.message, 'error', container);
            }
        }
        
        /**
         * Render PDF page
         */
        async function renderPage(pageNum) {
            if (!pdfDoc) return;
            
            try {
                const page = await pdfDoc.getPage(pageNum);
                const viewport = page.getViewport({ scale: 2.0 });
                
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                
                pdfPreview.innerHTML = '';
                pdfPreview.appendChild(canvas);
                
                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;
                
                downloadBtn.style.display = 'inline-block';
            } catch (error) {
                showMessage('Error rendering page: ' + error.message, 'error', container);
            }
        }
        
        /**
         * Convert current page to image
         */
        async function convertPageToImage() {
            if (!pdfDoc) return;
            
            convertBtn.disabled = true;
            convertBtn.innerHTML = '<span class="loading"></span> Converting...';
            
            try {
                await renderPage(currentPage);
                showMessage('Page converted to image successfully!', 'success', container);
            } catch (error) {
                showMessage('Error converting page: ' + error.message, 'error', container);
            } finally {
                convertBtn.disabled = false;
                convertBtn.textContent = 'Convert Page to Image';
            }
        }
    },
    
    /**
     * Merge PDF Tool
     * UI for merging multiple PDF files (placeholder - requires pdf-lib for full functionality)
     */
    'merge-pdf'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Merge PDF</h1>
                    <p>Combine multiple PDF files into one document</p>
                </div>
                
                <div class="message message-info">
                    <strong>Note:</strong> This is a client-side demo. For full PDF merging functionality, 
                    a library like pdf-lib would be required. This tool provides the UI structure.
                </div>
                
                <div class="form-group">
                    <label class="form-label">Upload PDF Files</label>
                    <div class="file-upload-area" id="uploadArea">
                        <div class="upload-icon">📤</div>
                        <div class="upload-text">Click to upload or drag and drop</div>
                        <div class="upload-hint">Select multiple PDF files (Max 10MB each)</div>
                        <input type="file" id="pdfInput" class="file-input" accept="application/pdf" multiple>
                    </div>
                </div>
                
                <div id="fileListSection" style="display: none;">
                    <div class="form-group">
                        <label class="form-label">Selected Files (drag to reorder)</label>
                        <ul class="file-list" id="fileList"></ul>
                    </div>
                    
                    <div class="btn-group">
                        <button id="mergeBtn" class="btn btn-primary">Merge PDFs</button>
                        <button id="clearBtn" class="btn btn-secondary">Clear All</button>
                    </div>
                </div>
                
                <div id="resultSection" style="display: none;">
                    <div class="result-container">
                        <div class="result-title">Merge Complete</div>
                        <div class="result-content">
                            <p>Your PDF files have been merged successfully!</p>
                            <button id="downloadBtn" class="btn btn-primary">Download Merged PDF</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const uploadArea = document.getElementById('uploadArea');
        const pdfInput = document.getElementById('pdfInput');
        const fileListSection = document.getElementById('fileListSection');
        const fileList = document.getElementById('fileList');
        const mergeBtn = document.getElementById('mergeBtn');
        const clearBtn = document.getElementById('clearBtn');
        const resultSection = document.getElementById('resultSection');
        const downloadBtn = document.getElementById('downloadBtn');
        
        let selectedFiles = [];
        
        uploadArea.addEventListener('click', () => pdfInput.click());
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
            const files = Array.from(e.dataTransfer.files).filter(f => FileUtils.isValidPDF(f));
            if (files.length > 0) {
                addFiles(files);
            }
        });
        
        pdfInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                addFiles(Array.from(e.target.files));
            }
        });
        
        mergeBtn.addEventListener('click', mergePDFs);
        clearBtn.addEventListener('click', clearFiles);
        downloadBtn.addEventListener('click', () => {
            showMessage('Full PDF merging requires pdf-lib library. This is a demo UI.', 'info', container);
        });
        
        /**
         * Add files to the list
         */
        function addFiles(files) {
            files.forEach(file => {
                if (!FileUtils.isValidPDF(file)) {
                    showMessage(`${file.name} is not a valid PDF file`, 'error', container);
                    return;
                }
                
                if (!FileUtils.isValidFileSize(file, 10)) {
                    showMessage(`${file.name} exceeds 10MB limit`, 'error', container);
                    return;
                }
                
                if (!selectedFiles.find(f => f.name === file.name && f.size === file.size)) {
                    selectedFiles.push(file);
                }
            });
            
            updateFileList();
        }
        
        /**
         * Update file list display
         */
        function updateFileList() {
            if (selectedFiles.length === 0) {
                fileListSection.style.display = 'none';
                return;
            }
            
            fileListSection.style.display = 'block';
            fileList.innerHTML = '';
            
            selectedFiles.forEach((file, index) => {
                const li = document.createElement('li');
                li.className = 'file-item';
                li.draggable = true;
                li.dataset.index = index;
                
                li.innerHTML = `
                    <span class="file-name">${file.name}</span>
                    <span class="file-size">${FileUtils.formatFileSize(file.size)}</span>
                    <button class="file-remove" data-index="${index}">×</button>
                `;
                
                // Remove file handler
                li.querySelector('.file-remove').addEventListener('click', (e) => {
                    e.stopPropagation();
                    const idx = parseInt(e.target.dataset.index);
                    selectedFiles.splice(idx, 1);
                    updateFileList();
                });
                
                // Drag and drop reordering
                li.addEventListener('dragstart', (e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/html', li.outerHTML);
                    li.classList.add('dragging');
                });
                
                li.addEventListener('dragend', () => {
                    li.classList.remove('dragging');
                });
                
                li.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                });
                
                li.addEventListener('drop', (e) => {
                    e.preventDefault();
                    const draggedIndex = parseInt(e.target.closest('.file-item').dataset.index);
                    const targetIndex = parseInt(li.dataset.index);
                    
                    if (draggedIndex !== targetIndex) {
                        const draggedFile = selectedFiles[draggedIndex];
                        selectedFiles.splice(draggedIndex, 1);
                        selectedFiles.splice(targetIndex, 0, draggedFile);
                        updateFileList();
                    }
                });
                
                fileList.appendChild(li);
            });
        }
        
        /**
         * Clear all files
         */
        function clearFiles() {
            selectedFiles = [];
            updateFileList();
            resultSection.style.display = 'none';
            pdfInput.value = '';
        }
        
        /**
         * Merge PDFs (placeholder - shows demo message)
         */
        async function mergePDFs() {
            if (selectedFiles.length < 2) {
                showMessage('Please select at least 2 PDF files to merge', 'error', container);
                return;
            }
            
            mergeBtn.disabled = true;
            mergeBtn.innerHTML = '<span class="loading"></span> Merging...';
            
            // Simulate processing
            setTimeout(() => {
                showMessage('PDF merging requires the pdf-lib library for full functionality. This is a demo UI showing the workflow.', 'info', container);
                resultSection.style.display = 'block';
                mergeBtn.disabled = false;
                mergeBtn.textContent = 'Merge PDFs';
            }, 1500);
        }
    }
};


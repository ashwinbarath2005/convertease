/**
 * ConvertEase - Text Tools
 * Text analysis and transformation tools
 */

const TextTools = {
    /**
     * Word Counter Tool
     * Count words, characters, sentences, paragraphs
     */
    'word-counter'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Word Counter</h1>
                    <p>Count words, characters, sentences, and paragraphs in your text</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Enter or paste your text</label>
                    <textarea id="textInput" class="form-textarea" placeholder="Start typing or paste your text here..."></textarea>
                </div>
                
                <div class="stats-container">
                    <div class="stat-box">
                        <div class="stat-value" id="wordCount">0</div>
                        <div class="stat-label">Words</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="charCount">0</div>
                        <div class="stat-label">Characters</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="charCountNoSpaces">0</div>
                        <div class="stat-label">Characters (no spaces)</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="sentenceCount">0</div>
                        <div class="stat-label">Sentences</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="paragraphCount">0</div>
                        <div class="stat-label">Paragraphs</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="readingTime">0</div>
                        <div class="stat-label">Reading Time (min)</div>
                    </div>
                </div>
                
                <div class="btn-group">
                    <button id="clearBtn" class="btn btn-secondary">Clear Text</button>
                    <button id="copyBtn" class="btn btn-secondary">Copy Text</button>
                </div>
            </div>
        `;
        
        const textInput = document.getElementById('textInput');
        const wordCount = document.getElementById('wordCount');
        const charCount = document.getElementById('charCount');
        const charCountNoSpaces = document.getElementById('charCountNoSpaces');
        const sentenceCount = document.getElementById('sentenceCount');
        const paragraphCount = document.getElementById('paragraphCount');
        const readingTime = document.getElementById('readingTime');
        const clearBtn = document.getElementById('clearBtn');
        const copyBtn = document.getElementById('copyBtn');
        
        // Debounced update function for performance
        const updateStats = debounce(() => {
            const text = textInput.value;
            
            // Word count
            const words = TextUtils.countWords(text);
            wordCount.textContent = formatNumber(words);
            
            // Character counts
            const chars = TextUtils.countCharacters(text, true);
            const charsNoSpaces = TextUtils.countCharacters(text, false);
            charCount.textContent = formatNumber(chars);
            charCountNoSpaces.textContent = formatNumber(charsNoSpaces);
            
            // Sentence count
            const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
            sentenceCount.textContent = formatNumber(sentences || 0);
            
            // Paragraph count
            const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
            paragraphCount.textContent = formatNumber(paragraphs || 0);
            
            // Reading time (average 200 words per minute)
            const readingTimeMinutes = (words / 200).toFixed(1);
            readingTime.textContent = readingTimeMinutes;
        }, 100);
        
        // Real-time updates
        textInput.addEventListener('input', updateStats);
        
        // Initial update
        updateStats();
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            textInput.value = '';
            updateStats();
            textInput.focus();
        });
        
        // Copy button
        copyBtn.addEventListener('click', () => {
            textInput.select();
            document.execCommand('copy');
            showMessage('Text copied to clipboard!', 'success', container);
        });
    },
    
    /**
     * Character Counter Tool
     * Count characters with detailed statistics
     */
    'character-counter'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Character Counter</h1>
                    <p>Count characters, words, and more in your text</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Enter or paste your text</label>
                    <textarea id="textInput" class="form-textarea" placeholder="Start typing or paste your text here..."></textarea>
                </div>
                
                <div class="form-group">
                    <div class="checkbox-item">
                        <input type="checkbox" id="includeSpaces" checked>
                        <label for="includeSpaces">Include spaces in character count</label>
                    </div>
                </div>
                
                <div class="stats-container">
                    <div class="stat-box">
                        <div class="stat-value" id="totalChars">0</div>
                        <div class="stat-label">Total Characters</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="charsNoSpaces">0</div>
                        <div class="stat-label">Characters (no spaces)</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="wordCount">0</div>
                        <div class="stat-label">Words</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="lineCount">0</div>
                        <div class="stat-label">Lines</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="spaceCount">0</div>
                        <div class="stat-label">Spaces</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="charLimit">0</div>
                        <div class="stat-label">Character Limit</div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Set Character Limit (optional)</label>
                    <input type="number" id="charLimitInput" class="form-input" placeholder="e.g., 280 for Twitter" min="0">
                </div>
                
                <div id="limitWarning" class="message" style="display: none;"></div>
                
                <div class="btn-group">
                    <button id="clearBtn" class="btn btn-secondary">Clear Text</button>
                    <button id="copyBtn" class="btn btn-secondary">Copy Text</button>
                </div>
            </div>
        `;
        
        const textInput = document.getElementById('textInput');
        const includeSpaces = document.getElementById('includeSpaces');
        const totalChars = document.getElementById('totalChars');
        const charsNoSpaces = document.getElementById('charsNoSpaces');
        const wordCount = document.getElementById('wordCount');
        const lineCount = document.getElementById('lineCount');
        const spaceCount = document.getElementById('spaceCount');
        const charLimit = document.getElementById('charLimit');
        const charLimitInput = document.getElementById('charLimitInput');
        const limitWarning = document.getElementById('limitWarning');
        const clearBtn = document.getElementById('clearBtn');
        const copyBtn = document.getElementById('copyBtn');
        
        // Update stats function
        const updateStats = debounce(() => {
            const text = textInput.value;
            const includeSpacesValue = includeSpaces.checked;
            const limit = parseInt(charLimitInput.value) || 0;
            
            // Character counts
            const total = text.length;
            const noSpaces = text.replace(/\s/g, '').length;
            const spaces = (text.match(/\s/g) || []).length;
            
            totalChars.textContent = formatNumber(includeSpacesValue ? total : noSpaces);
            charsNoSpaces.textContent = formatNumber(noSpaces);
            spaceCount.textContent = formatNumber(spaces);
            
            // Word count
            const words = TextUtils.countWords(text);
            wordCount.textContent = formatNumber(words);
            
            // Line count
            const lines = text.split('\n').length;
            lineCount.textContent = formatNumber(lines);
            
            // Character limit
            if (limit > 0) {
                charLimit.textContent = formatNumber(limit);
                const currentCount = includeSpacesValue ? total : noSpaces;
                const remaining = limit - currentCount;
                
                if (remaining < 0) {
                    limitWarning.style.display = 'block';
                    limitWarning.className = 'message message-error';
                    limitWarning.textContent = `Exceeded limit by ${formatNumber(Math.abs(remaining))} characters`;
                } else if (remaining <= limit * 0.1) {
                    limitWarning.style.display = 'block';
                    limitWarning.className = 'message message-info';
                    limitWarning.textContent = `${formatNumber(remaining)} characters remaining`;
                } else {
                    limitWarning.style.display = 'none';
                }
            } else {
                charLimit.textContent = '—';
                limitWarning.style.display = 'none';
            }
        }, 100);
        
        // Event listeners
        textInput.addEventListener('input', updateStats);
        includeSpaces.addEventListener('change', updateStats);
        charLimitInput.addEventListener('input', updateStats);
        
        // Initial update
        updateStats();
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            textInput.value = '';
            charLimitInput.value = '';
            updateStats();
            textInput.focus();
        });
        
        // Copy button
        copyBtn.addEventListener('click', () => {
            textInput.select();
            document.execCommand('copy');
            showMessage('Text copied to clipboard!', 'success', container);
        });
    },
    
    /**
     * Case Converter Tool
     * Convert text to different cases
     */
    'case-converter'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Case Converter</h1>
                    <p>Convert text to uppercase, lowercase, title case, and more</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Enter or paste your text</label>
                    <textarea id="textInput" class="form-textarea" placeholder="Start typing or paste your text here..."></textarea>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Select Case Type</label>
                    <div class="radio-group">
                        <div class="radio-item">
                            <input type="radio" id="case-uppercase" name="caseType" value="uppercase">
                            <label for="case-uppercase">UPPERCASE</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-lowercase" name="caseType" value="lowercase" checked>
                            <label for="case-lowercase">lowercase</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-title" name="caseType" value="title">
                            <label for="case-title">Title Case</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-sentence" name="caseType" value="sentence">
                            <label for="case-sentence">Sentence case</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-camel" name="caseType" value="camel">
                            <label for="case-camel">camelCase</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-kebab" name="caseType" value="kebab">
                            <label for="case-kebab">kebab-case</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="case-snake" name="caseType" value="snake">
                            <label for="case-snake">snake_case</label>
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Converted Text</label>
                    <textarea id="outputText" class="form-textarea" readonly placeholder="Converted text will appear here..."></textarea>
                </div>
                
                <div class="stats-container">
                    <div class="stat-box">
                        <div class="stat-value" id="inputChars">0</div>
                        <div class="stat-label">Input Characters</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value" id="outputChars">0</div>
                        <div class="stat-label">Output Characters</div>
                    </div>
                </div>
                
                <div class="btn-group">
                    <button id="convertBtn" class="btn btn-primary">Convert Text</button>
                    <button id="copyBtn" class="btn btn-secondary">Copy Converted Text</button>
                    <button id="clearBtn" class="btn btn-secondary">Clear All</button>
                </div>
            </div>
        `;
        
        const textInput = document.getElementById('textInput');
        const outputText = document.getElementById('outputText');
        const caseRadios = document.querySelectorAll('input[name="caseType"]');
        const inputChars = document.getElementById('inputChars');
        const outputChars = document.getElementById('outputChars');
        const convertBtn = document.getElementById('convertBtn');
        const copyBtn = document.getElementById('copyBtn');
        const clearBtn = document.getElementById('clearBtn');
        
        // Update character counts
        const updateCharCounts = () => {
            inputChars.textContent = formatNumber(textInput.value.length);
            outputChars.textContent = formatNumber(outputText.value.length);
        };
        
        // Convert text
        const convertText = () => {
            const text = textInput.value;
            const selectedCase = document.querySelector('input[name="caseType"]:checked').value;
            
            const converted = TextUtils.convertCase(text, selectedCase);
            outputText.value = converted;
            updateCharCounts();
        };
        
        // Event listeners
        textInput.addEventListener('input', updateCharCounts);
        caseRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (textInput.value) {
                    convertText();
                }
            });
        });
        
        convertBtn.addEventListener('click', convertText);
        
        copyBtn.addEventListener('click', () => {
            if (outputText.value) {
                outputText.select();
                document.execCommand('copy');
                showMessage('Converted text copied to clipboard!', 'success', container);
            } else {
                showMessage('Please convert text first', 'error', container);
            }
        });
        
        clearBtn.addEventListener('click', () => {
            textInput.value = '';
            outputText.value = '';
            updateCharCounts();
            textInput.focus();
        });
        
        // Initial character count
        updateCharCounts();
    }
};


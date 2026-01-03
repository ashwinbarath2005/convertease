/**
 * ConvertEase - Utility Tools
 * Password generator, BMI calculator, and age calculator
 */

const UtilityTools = {
    /**
     * Password Generator Tool
     * Generate secure passwords with customizable options
     */
    'password-generator'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Password Generator</h1>
                    <p>Generate strong, secure passwords with customizable options</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Password Length</label>
                    <div class="slider-container">
                        <input type="range" id="lengthSlider" class="slider" min="8" max="64" value="16">
                        <div class="slider-value">Length: <span id="lengthValue">16</span> characters</div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Include Characters</label>
                    <div class="checkbox-group">
                        <div class="checkbox-item">
                            <input type="checkbox" id="includeUppercase" checked>
                            <label for="includeUppercase">Uppercase Letters (A-Z)</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="includeLowercase" checked>
                            <label for="includeLowercase">Lowercase Letters (a-z)</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="includeNumbers" checked>
                            <label for="includeNumbers">Numbers (0-9)</label>
                        </div>
                        <div class="checkbox-item">
                            <input type="checkbox" id="includeSymbols" checked>
                            <label for="includeSymbols">Symbols (!@#$%^&*)</label>
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Generated Password</label>
                    <div style="display: flex; gap: 0.5rem;">
                        <input type="text" id="passwordOutput" class="form-input" readonly>
                        <button id="copyPasswordBtn" class="btn btn-secondary" title="Copy password">📋</button>
                    </div>
                </div>
                
                <div class="form-group">
                    <div class="stat-box" style="margin: 0;">
                        <div class="stat-label">Password Strength</div>
                        <div class="stat-value" id="strengthIndicator" style="font-size: 1.2rem;">—</div>
                    </div>
                </div>
                
                <div class="btn-group">
                    <button id="generateBtn" class="btn btn-primary">Generate Password</button>
                    <button id="generateMultipleBtn" class="btn btn-secondary">Generate 5 Passwords</button>
                </div>
                
                <div id="multiplePasswords" style="display: none; margin-top: 2rem;">
                    <div class="result-container">
                        <div class="result-title">Multiple Passwords</div>
                        <div class="result-content" id="multiplePasswordsList"></div>
                    </div>
                </div>
            </div>
        `;
        
        const lengthSlider = document.getElementById('lengthSlider');
        const lengthValue = document.getElementById('lengthValue');
        const includeUppercase = document.getElementById('includeUppercase');
        const includeLowercase = document.getElementById('includeLowercase');
        const includeNumbers = document.getElementById('includeNumbers');
        const includeSymbols = document.getElementById('includeSymbols');
        const passwordOutput = document.getElementById('passwordOutput');
        const copyPasswordBtn = document.getElementById('copyPasswordBtn');
        const strengthIndicator = document.getElementById('strengthIndicator');
        const generateBtn = document.getElementById('generateBtn');
        const generateMultipleBtn = document.getElementById('generateMultipleBtn');
        const multiplePasswords = document.getElementById('multiplePasswords');
        const multiplePasswordsList = document.getElementById('multiplePasswordsList');
        
        // Character sets
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        // Update length display
        lengthSlider.addEventListener('input', (e) => {
            lengthValue.textContent = e.target.value;
        });
        
        // Generate password
        generateBtn.addEventListener('click', () => {
            const password = generatePassword();
            passwordOutput.value = password;
            updateStrengthIndicator(password);
            multiplePasswords.style.display = 'none';
        });
        
        // Generate multiple passwords
        generateMultipleBtn.addEventListener('click', () => {
            const passwords = [];
            for (let i = 0; i < 5; i++) {
                passwords.push(generatePassword());
            }
            
            multiplePasswordsList.innerHTML = passwords.map((pwd, idx) => `
                <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;">
                    <input type="text" value="${pwd}" class="form-input" readonly style="flex: 1;">
                    <button class="btn btn-secondary copy-pwd-btn" data-password="${pwd}" title="Copy">📋</button>
                </div>
            `).join('');
            
            // Add copy handlers
            multiplePasswordsList.querySelectorAll('.copy-pwd-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const pwd = btn.dataset.password;
                    navigator.clipboard.writeText(pwd).then(() => {
                        showMessage('Password copied!', 'success', container);
                    });
                });
            });
            
            multiplePasswords.style.display = 'block';
        });
        
        // Copy password
        copyPasswordBtn.addEventListener('click', () => {
            if (passwordOutput.value) {
                passwordOutput.select();
                document.execCommand('copy');
                showMessage('Password copied to clipboard!', 'success', container);
            }
        });
        
        /**
         * Generate a random password
         */
        function generatePassword() {
            let charset = '';
            
            if (includeUppercase.checked) charset += uppercase;
            if (includeLowercase.checked) charset += lowercase;
            if (includeNumbers.checked) charset += numbers;
            if (includeSymbols.checked) charset += symbols;
            
            if (charset.length === 0) {
                showMessage('Please select at least one character type', 'error', container);
                return '';
            }
            
            const length = parseInt(lengthSlider.value);
            let password = '';
            
            // Ensure at least one character from each selected type
            if (includeUppercase.checked) {
                password += uppercase[Math.floor(Math.random() * uppercase.length)];
            }
            if (includeLowercase.checked) {
                password += lowercase[Math.floor(Math.random() * lowercase.length)];
            }
            if (includeNumbers.checked) {
                password += numbers[Math.floor(Math.random() * numbers.length)];
            }
            if (includeSymbols.checked) {
                password += symbols[Math.floor(Math.random() * symbols.length)];
            }
            
            // Fill the rest randomly
            for (let i = password.length; i < length; i++) {
                password += charset[Math.floor(Math.random() * charset.length)];
            }
            
            // Shuffle the password
            return password.split('').sort(() => Math.random() - 0.5).join('');
        }
        
        /**
         * Calculate and display password strength
         */
        function updateStrengthIndicator(password) {
            if (!password) {
                strengthIndicator.textContent = '—';
                strengthIndicator.style.color = '';
                return;
            }
            
            let strength = 0;
            let strengthText = '';
            let strengthColor = '';
            
            // Length check
            if (password.length >= 12) strength += 2;
            else if (password.length >= 8) strength += 1;
            
            // Character variety
            if (/[a-z]/.test(password)) strength += 1;
            if (/[A-Z]/.test(password)) strength += 1;
            if (/[0-9]/.test(password)) strength += 1;
            if (/[^a-zA-Z0-9]/.test(password)) strength += 1;
            
            // Determine strength level
            if (strength <= 2) {
                strengthText = 'Weak';
                strengthColor = '#ea4335';
            } else if (strength <= 4) {
                strengthText = 'Medium';
                strengthColor = '#fbbc04';
            } else if (strength <= 6) {
                strengthText = 'Strong';
                strengthColor = '#34a853';
            } else {
                strengthText = 'Very Strong';
                strengthColor = '#137333';
            }
            
            strengthIndicator.textContent = strengthText;
            strengthIndicator.style.color = strengthColor;
        }
        
        // Generate initial password
        generateBtn.click();
    },
    
    /**
     * BMI Calculator Tool
     * Calculate Body Mass Index
     */
    'bmi-calculator'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>BMI Calculator</h1>
                    <p>Calculate your Body Mass Index (BMI)</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Measurement System</label>
                    <div class="radio-group">
                        <div class="radio-item">
                            <input type="radio" id="unit-metric" name="unit" value="metric" checked>
                            <label for="unit-metric">Metric (kg, cm)</label>
                        </div>
                        <div class="radio-item">
                            <input type="radio" id="unit-imperial" name="unit" value="imperial">
                            <label for="unit-imperial">Imperial (lbs, ft/in)</label>
                        </div>
                    </div>
                </div>
                
                <div id="metricInputs">
                    <div class="form-group">
                        <label class="form-label">Weight (kg)</label>
                        <input type="number" id="weightKg" class="form-input" placeholder="e.g., 70" min="1" max="500" step="0.1">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Height (cm)</label>
                        <input type="number" id="heightCm" class="form-input" placeholder="e.g., 175" min="50" max="300" step="0.1">
                    </div>
                </div>
                
                <div id="imperialInputs" style="display: none;">
                    <div class="form-group">
                        <label class="form-label">Weight (lbs)</label>
                        <input type="number" id="weightLbs" class="form-input" placeholder="e.g., 154" min="1" max="1100" step="0.1">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Height</label>
                        <div style="display: flex; gap: 1rem;">
                            <div style="flex: 1;">
                                <input type="number" id="heightFeet" class="form-input" placeholder="Feet" min="1" max="10" step="1">
                            </div>
                            <div style="flex: 1;">
                                <input type="number" id="heightInches" class="form-input" placeholder="Inches" min="0" max="11" step="1">
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="btn-group">
                    <button id="calculateBtn" class="btn btn-primary">Calculate BMI</button>
                    <button id="clearBtn" class="btn btn-secondary">Clear</button>
                </div>
                
                <div id="resultSection" style="display: none; margin-top: 2rem;">
                    <div class="result-container">
                        <div class="stats-container">
                            <div class="stat-box">
                                <div class="stat-value" id="bmiValue">—</div>
                                <div class="stat-label">BMI</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-value" id="bmiCategory" style="font-size: 1.2rem;">—</div>
                                <div class="stat-label">Category</div>
                            </div>
                        </div>
                        <div class="result-content" style="margin-top: 1rem;">
                            <p id="bmiInterpretation"></p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const unitRadios = document.querySelectorAll('input[name="unit"]');
        const metricInputs = document.getElementById('metricInputs');
        const imperialInputs = document.getElementById('imperialInputs');
        const weightKg = document.getElementById('weightKg');
        const heightCm = document.getElementById('heightCm');
        const weightLbs = document.getElementById('weightLbs');
        const heightFeet = document.getElementById('heightFeet');
        const heightInches = document.getElementById('heightInches');
        const calculateBtn = document.getElementById('calculateBtn');
        const clearBtn = document.getElementById('clearBtn');
        const resultSection = document.getElementById('resultSection');
        const bmiValue = document.getElementById('bmiValue');
        const bmiCategory = document.getElementById('bmiCategory');
        const bmiInterpretation = document.getElementById('bmiInterpretation');
        
        // Toggle between metric and imperial
        unitRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'metric') {
                    metricInputs.style.display = 'block';
                    imperialInputs.style.display = 'none';
                } else {
                    metricInputs.style.display = 'none';
                    imperialInputs.style.display = 'block';
                }
                resultSection.style.display = 'none';
            });
        });
        
        // Calculate BMI
        calculateBtn.addEventListener('click', () => {
            const isMetric = document.querySelector('input[name="unit"]:checked').value === 'metric';
            let weight, height;
            
            if (isMetric) {
                weight = parseFloat(weightKg.value);
                height = parseFloat(heightCm.value) / 100; // Convert cm to meters
                
                if (!weight || !height || weight <= 0 || height <= 0) {
                    showMessage('Please enter valid weight and height values', 'error', container);
                    return;
                }
            } else {
                weight = parseFloat(weightLbs.value);
                const feet = parseFloat(heightFeet.value) || 0;
                const inches = parseFloat(heightInches.value) || 0;
                height = (feet * 12 + inches) * 0.0254; // Convert to meters
                
                if (!weight || !height || weight <= 0 || height <= 0) {
                    showMessage('Please enter valid weight and height values', 'error', container);
                    return;
                }
            }
            
            // Calculate BMI: weight (kg) / height (m)²
            const bmi = weight / (height * height);
            
            // Determine category
            let category, color, interpretation;
            if (bmi < 18.5) {
                category = 'Underweight';
                color = '#4285f4';
                interpretation = 'You are underweight. Consider consulting with a healthcare provider about healthy weight gain.';
            } else if (bmi < 25) {
                category = 'Normal';
                color = '#34a853';
                interpretation = 'You have a normal body weight. Maintain a balanced diet and regular exercise.';
            } else if (bmi < 30) {
                category = 'Overweight';
                color = '#fbbc04';
                interpretation = 'You are overweight. Consider a balanced diet and regular exercise to achieve a healthy weight.';
            } else {
                category = 'Obese';
                color = '#ea4335';
                interpretation = 'You are in the obese range. Consider consulting with a healthcare provider about weight management strategies.';
            }
            
            bmiValue.textContent = bmi.toFixed(1);
            bmiCategory.textContent = category;
            bmiCategory.style.color = color;
            bmiInterpretation.textContent = interpretation;
            resultSection.style.display = 'block';
        });
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            weightKg.value = '';
            heightCm.value = '';
            weightLbs.value = '';
            heightFeet.value = '';
            heightInches.value = '';
            resultSection.style.display = 'none';
        });
    },
    
    /**
     * Age Calculator Tool
     * Calculate age in years, months, and days
     */
    'age-calculator'(container) {
        container.innerHTML = `
            <div class="tool-container">
                <div class="tool-header">
                    <h1>Age Calculator</h1>
                    <p>Calculate your exact age in years, months, and days</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Date of Birth</label>
                    <input type="date" id="birthDate" class="form-input">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Calculate Age As Of (optional)</label>
                    <input type="date" id="targetDate" class="form-input">
                    <small style="color: var(--text-secondary);">Leave empty to calculate age as of today</small>
                </div>
                
                <div class="btn-group">
                    <button id="calculateBtn" class="btn btn-primary">Calculate Age</button>
                    <button id="clearBtn" class="btn btn-secondary">Clear</button>
                </div>
                
                <div id="resultSection" style="display: none; margin-top: 2rem;">
                    <div class="result-container">
                        <div class="stats-container">
                            <div class="stat-box">
                                <div class="stat-value" id="years">—</div>
                                <div class="stat-label">Years</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-value" id="months">—</div>
                                <div class="stat-label">Months</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-value" id="days">—</div>
                                <div class="stat-label">Days</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-value" id="totalDays">—</div>
                                <div class="stat-label">Total Days</div>
                            </div>
                        </div>
                        <div class="result-content" style="margin-top: 1rem;">
                            <p id="ageDescription"></p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const birthDate = document.getElementById('birthDate');
        const targetDate = document.getElementById('targetDate');
        const calculateBtn = document.getElementById('calculateBtn');
        const clearBtn = document.getElementById('clearBtn');
        const resultSection = document.getElementById('resultSection');
        const years = document.getElementById('years');
        const months = document.getElementById('months');
        const days = document.getElementById('days');
        const totalDays = document.getElementById('totalDays');
        const ageDescription = document.getElementById('ageDescription');
        
        // Set max date to today
        const today = new Date().toISOString().split('T')[0];
        birthDate.setAttribute('max', today);
        targetDate.setAttribute('max', today);
        
        // Calculate age
        calculateBtn.addEventListener('click', () => {
            const birth = new Date(birthDate.value);
            const target = targetDate.value ? new Date(targetDate.value) : new Date();
            
            if (!birthDate.value) {
                showMessage('Please enter your date of birth', 'error', container);
                return;
            }
            
            if (isNaN(birth.getTime())) {
                showMessage('Please enter a valid date of birth', 'error', container);
                return;
            }
            
            if (birth > target) {
                showMessage('Date of birth cannot be in the future', 'error', container);
                return;
            }
            
            // Calculate age
            let yearsDiff = target.getFullYear() - birth.getFullYear();
            let monthsDiff = target.getMonth() - birth.getMonth();
            let daysDiff = target.getDate() - birth.getDate();
            
            // Adjust for negative days
            if (daysDiff < 0) {
                monthsDiff--;
                const lastMonth = new Date(target.getFullYear(), target.getMonth(), 0);
                daysDiff += lastMonth.getDate();
            }
            
            // Adjust for negative months
            if (monthsDiff < 0) {
                yearsDiff--;
                monthsDiff += 12;
            }
            
            // Calculate total days
            const totalDaysDiff = Math.floor((target - birth) / (1000 * 60 * 60 * 24));
            
            years.textContent = formatNumber(yearsDiff);
            months.textContent = formatNumber(monthsDiff);
            days.textContent = formatNumber(daysDiff);
            totalDays.textContent = formatNumber(totalDaysDiff);
            
            const targetDateStr = targetDate.value ? new Date(targetDate.value).toLocaleDateString() : 'today';
            ageDescription.textContent = `As of ${targetDateStr}, you are ${yearsDiff} years, ${monthsDiff} months, and ${daysDiff} days old. That's ${totalDaysDiff.toLocaleString()} days in total!`;
            
            resultSection.style.display = 'block';
        });
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            birthDate.value = '';
            targetDate.value = '';
            resultSection.style.display = 'none';
        });
    }
};


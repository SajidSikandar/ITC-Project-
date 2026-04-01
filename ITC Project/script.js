// =====================================================
// GLOBAL VARIABLES
// =====================================================
let masterKey = null; // Stores the master password for encryption/decryption
let isVaultUnlocked = false;

// =====================================================
// ENCRYPTION & DECRYPTION FUNCTIONS
// =====================================================

/**
 * Encrypt text using AES-256 encryption
 * @param {string} text - Plain text to encrypt
 * @param {string} key - Master password key
 * @returns {string} - Encrypted text
 */
function encryptText(text, key) {
    try {
        const encrypted = CryptoJS.AES.encrypt(text, key).toString();
        return encrypted;
    } catch (error) {
        console.error('Encryption error:', error);
        return null;
    }
}

/**
 * Decrypt text using AES-256 decryption
 * @param {string} encryptedText - Encrypted text
 * @param {string} key - Master password key
 * @returns {string} - Decrypted plain text
 */
function decryptText(encryptedText, key) {
    try {
        const decrypted = CryptoJS.AES.decrypt(encryptedText, key);
        const plainText = decrypted.toString(CryptoJS.enc.Utf8);
        return plainText;
    } catch (error) {
        console.error('Decryption error:', error);
        return null;
    }
}

/**
 * Hash the master password for verification
 * @param {string} password - Master password
 * @returns {string} - SHA-256 hash
 */
function hashPassword(password) {
    return CryptoJS.SHA256(password).toString();
}

// =====================================================
// VAULT LOCK/UNLOCK FUNCTIONS
// =====================================================

/**
 * Unlock the vault with master password
 */
function unlockVault() {
    const masterPassword = document.getElementById('masterPassword').value;
    
    if (!masterPassword) {
        alert('Please enter a master password');
        return;
    }
    
    // Check if this is first time (no master password set)
    const storedHash = localStorage.getItem('masterPasswordHash');
    
    if (storedHash === null) {
        // First time - set the master password
        const hash = hashPassword(masterPassword);
        localStorage.setItem('masterPasswordHash', hash);
        masterKey = masterPassword;
        isVaultUnlocked = true;
        
        showAlert('success', 'Master password set successfully! Your vault is now ready.');
        showVault();
    } else {
        // Verify master password
        const inputHash = hashPassword(masterPassword);
        
        if (inputHash === storedHash) {
            masterKey = masterPassword;
            isVaultUnlocked = true;
            showVault();
        } else {
            showAlert('error', 'Incorrect master password. Please try again.');
            document.getElementById('masterPassword').value = '';
        }
    }
}

/**
 * Lock the vault
 */
function lockVault() {
    masterKey = null;
    isVaultUnlocked = false;
    
    // Clear sensitive data from memory
    document.getElementById('website').value = '';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('masterPassword').value = '';
    
    // Hide vault, show login
    document.getElementById('vaultSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'block';
}

/**
 * Show vault section
 */
function showVault() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('vaultSection').style.display = 'block';
    document.getElementById('masterPassword').value = '';
    showPasswords();
}

// =====================================================
// ALERT FUNCTIONS
// =====================================================

/**
 * Show alert message
 */
function showAlert(type, message) {
    const vaultSection = document.getElementById('vaultSection');
    const loginSection = document.getElementById('loginSection');
    const targetSection = isVaultUnlocked ? vaultSection : loginSection;
    
    // Remove existing alerts
    const existingAlert = targetSection.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert at the top
    targetSection.insertBefore(alert, targetSection.firstChild);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// =====================================================
// PASSWORD MANAGEMENT FUNCTIONS
// =====================================================

/**
 * Save password function
 */
function savePassword() {
    // Check if vault is unlocked
    if (!isVaultUnlocked || !masterKey) {
        alert('Please unlock the vault first');
        return;
    }
    
    // Get input values
    const website = document.getElementById("website").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    
    // Check empty fields
    if (website === "" || username === "" || password === "") {
        showAlert('error', 'Please fill all fields');
        return;
    }
    
    // Get passwords from localStorage
    let savedPasswords = localStorage.getItem("passwords");
    
    // If no data, create empty array
    if (savedPasswords === null) {
        savedPasswords = [];
    } else {
        savedPasswords = JSON.parse(savedPasswords);
    }
    
    // Encrypt the password using master key
    const encryptedPassword = encryptText(password, masterKey);
    
    if (!encryptedPassword) {
        showAlert('error', 'Encryption failed. Please try again.');
        return;
    }
    
    // Create password object
    const newPassword = {
        website: website,
        username: username,
        password: encryptedPassword, // Store encrypted password
        createdAt: new Date().toISOString()
    };
    
    // Add to array
    savedPasswords.push(newPassword);
    
    // Save back to localStorage
    localStorage.setItem("passwords", JSON.stringify(savedPasswords));
    
    // Clear inputs
    document.getElementById("website").value = "";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    
    // Show success message
    showAlert('success', 'Password saved successfully! 🔒');
    
    // Refresh list
    showPasswords();
}

/**
 * Display passwords
 */
function showPasswords() {
    // Check if vault is unlocked
    if (!isVaultUnlocked || !masterKey) {
        return;
    }
    
    const tableBody = document.getElementById("passwordList");
    tableBody.innerHTML = "";
    
    let savedPasswords = localStorage.getItem("passwords");
    
    // If no passwords
    if (savedPasswords === null) {
        tableBody.innerHTML = "<tr><td colspan='4' class='no-data'>No Data To Show</td></tr>";
        return;
    }
    
    savedPasswords = JSON.parse(savedPasswords);
    
    // If empty array
    if (savedPasswords.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='4' class='no-data'>No Data To Show</td></tr>";
        return;
    }
    
    // Loop through passwords
    for (let i = 0; i < savedPasswords.length; i++) {
        const row = document.createElement("tr");
        
        const websiteCell = document.createElement("td");
        const usernameCell = document.createElement("td");
        const passwordCell = document.createElement("td");
        const actionCell = document.createElement("td");
        
        websiteCell.innerText = savedPasswords[i].website;
        usernameCell.innerText = savedPasswords[i].username;
        
        // Password cell with show/hide toggle
        const passwordDiv = document.createElement("div");
        passwordDiv.className = "password-cell";
        
        const passwordSpan = document.createElement("span");
        passwordSpan.className = "password-display";
        passwordSpan.innerText = "••••••••";
        passwordSpan.dataset.encrypted = savedPasswords[i].password;
        passwordSpan.dataset.visible = "false";
        
        const toggleBtn = document.createElement("button");
        toggleBtn.className = "toggle-btn";
        toggleBtn.innerText = "Show";
        toggleBtn.onclick = function() {
            togglePasswordVisibility(passwordSpan, toggleBtn);
        };
        
        passwordDiv.appendChild(passwordSpan);
        passwordDiv.appendChild(toggleBtn);
        passwordCell.appendChild(passwordDiv);
        
        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = function () {
            deletePassword(this);
        };
        
        actionCell.appendChild(deleteBtn);
        
        row.appendChild(websiteCell);
        row.appendChild(usernameCell);
        row.appendChild(passwordCell);
        row.appendChild(actionCell);
        
        tableBody.appendChild(row);
    }
}

/**
 * Toggle password visibility
 */
function togglePasswordVisibility(passwordSpan, toggleBtn) {
    const isVisible = passwordSpan.dataset.visible === "true";
    
    if (isVisible) {
        // Hide password
        passwordSpan.innerText = "••••••••";
        passwordSpan.dataset.visible = "false";
        toggleBtn.innerText = "Show";
    } else {
        // Show password - decrypt it
        const encryptedPassword = passwordSpan.dataset.encrypted;
        const decryptedPassword = decryptText(encryptedPassword, masterKey);
        
        if (decryptedPassword) {
            passwordSpan.innerText = decryptedPassword;
            passwordSpan.dataset.visible = "true";
            toggleBtn.innerText = "Hide";
        } else {
            alert('Failed to decrypt password. Master key might be incorrect.');
        }
    }
}

/**
 * Delete password
 */
function deletePassword(button) {
    if (!confirm('Are you sure you want to delete this password?')) {
        return;
    }
    
    const row = button.parentNode.parentNode;
    const index = row.rowIndex - 1;
    
    let savedPasswords = JSON.parse(localStorage.getItem("passwords"));
    
    savedPasswords.splice(index, 1);
    
    localStorage.setItem("passwords", JSON.stringify(savedPasswords));
    
    showAlert('success', 'Password deleted successfully');
    showPasswords();
}

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

/**
 * Clear all data (for testing/reset)
 */
function clearAllData() {
    if (confirm('⚠️ WARNING: This will delete ALL passwords and master password. Are you sure?')) {
        localStorage.removeItem('passwords');
        localStorage.removeItem('masterPasswordHash');
        alert('All data cleared. Please refresh the page.');
        location.reload();
    }
}

// =====================================================
// INITIALIZE
// =====================================================

// Run when page loads
window.onload = function () {
    // Check if master password is set
    const storedHash = localStorage.getItem('masterPasswordHash');
    
    if (storedHash) {
        console.log('Vault exists. Please enter master password to unlock.');
    } else {
        console.log('No vault found. Create a new master password to get started.');
    }
    
    // Show login section by default
    document.getElementById('vaultSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'block';
};

// Add keyboard shortcut for Enter key on master password input
document.addEventListener('DOMContentLoaded', function() {
    const masterPasswordInput = document.getElementById('masterPassword');
    if (masterPasswordInput) {
        masterPasswordInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                unlockVault();
            }
        });
    }
});
const API_BASE = 'http://localhost:8080/api';

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tab = btn.dataset.tab;
        document.getElementById('loginSection').style.display = 'block';
        document.getElementById('registerSection').style.display = 'none';
    });
});

function normalizeRole(role) {
    if (!role) return null;
    return role.startsWith('ROLE_') ? role.substring(5) : role;
}

// Login form handling
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.querySelector('.tab-btn.active').dataset.tab === 'admin' ? 'ADMIN' : 'STUDENT';
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        const normalizedRole = normalizeRole(data.role);
        
        if (response.ok) {
            if (role === 'ADMIN' && normalizedRole !== 'ADMIN') {
                showMessage('Invalid admin credentials', 'error');
                return;
            }
            
            localStorage.setItem('user', JSON.stringify({ ...data, role: normalizedRole }));
            
            if (normalizedRole === 'ADMIN') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'student.html';
            }
        } else {
            showMessage(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('Connection error. Make sure backend is running.', 'error');
    }
});

function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
}

// Register form handling
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const user = {
        name: document.getElementById('regName').value,
        username: document.getElementById('regUsername').value,
        password: document.getElementById('regPassword').value,
        email: document.getElementById('regEmail').value,
        role: 'STUDENT'
    };
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(user)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Registration successful! Please login.', 'success');
            // Switch to login tab
            document.querySelector('.tab-btn[data-tab="student"]').click();
            document.getElementById('registerForm').reset();
        } else {
            showMessage(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage('Connection error. Make sure backend is running.', 'error');
    }
});
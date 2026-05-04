const API_BASE = 'http://localhost:8080/api';

let currentUser = null;
let chart = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUser = JSON.parse(user);
    if (currentUser.role !== 'ADMIN') {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('adminName').textContent = currentUser.name;
    loadStudents();
    loadExams();
    loadResults();
});

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Load Students
async function loadStudents() {
    try {
        const response = await fetch(`${API_BASE}/admin/students`, { credentials: 'include' });
        const students = await response.json();
        
        const tbody = document.getElementById('studentsTable');
        tbody.innerHTML = students.map(s => `
            <tr>
                <td>${s.id}</td>
                <td>${s.name}</td>
                <td>${s.username}</td>
                <td>
                    <button class="btn-small" onclick="deleteStudent(${s.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

// Add Student
document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const student = {
        name: document.getElementById('studentName').value,
        username: document.getElementById('studentUsername').value,
        password: document.getElementById('studentPassword').value,
        email: document.getElementById('studentEmail').value,
        role: 'STUDENT'
    };
    
    try {
        const response = await fetch(`${API_BASE}/admin/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(student)
        });
        
        if (response.ok) {
            closeModal('studentModal');
            loadStudents();
            document.getElementById('studentForm').reset();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to add student');
        }
    } catch (error) {
        alert('Error adding student');
    }
});

// Delete Student
async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        try {
            await fetch(`${API_BASE}/admin/students/${id}`, { method: 'DELETE', credentials: 'include' });
            loadStudents();
        } catch (error) {
            alert('Error deleting student');
        }
    }
}

// Load Exams
async function loadExams() {
    try {
        const response = await fetch(`${API_BASE}/admin/exams`, { credentials: 'include' });
        const exams = await response.json();
        
        const tbody = document.getElementById('examsTable');
        tbody.innerHTML = exams.map(e => `
            <tr>
                <td>${e.title}</td>
                <td>${e.duration} min</td>
                <td>${new Date(e.dueDate).toLocaleDateString()}</td>
                <td><span class="status ${e.active ? 'active' : 'inactive'}">${e.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn-small" onclick="openQuestionsModal(${e.id})">Questions</button>
                    <button class="btn-small" onclick="openAssignModal(${e.id})">Assign</button>
                    <button class="btn-small" onclick="deleteExam(${e.id})">Delete</button>
                </td>
            </tr>
        `).join('');
        
        // Update exam filter
        const filter = document.getElementById('examFilter');
        filter.innerHTML = '<option value="">Select Exam</option>' + 
            exams.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
    } catch (error) {
        console.error('Error loading exams:', error);
    }
}

// Create Exam
document.getElementById('examForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const exam = {
        title: document.getElementById('examTitle').value,
        description: document.getElementById('examDescription').value,
        duration: parseInt(document.getElementById('examDuration').value),
        totalMarks: parseInt(document.getElementById('examTotalMarks').value),
        startDate: document.getElementById('examStartDate').value,
        dueDate: document.getElementById('examDueDate').value,
        active: true,
        questions: []
    };
    
    try {
        const response = await fetch(`${API_BASE}/admin/exams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(exam)
        });
        
        if (response.ok) {
            closeModal('examModal');
            loadExams();
            document.getElementById('examForm').reset();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to create exam');
        }
    } catch (error) {
        alert('Error creating exam');
    }
});

// Delete Exam
async function deleteExam(id) {
    if (confirm('Are you sure you want to delete this exam?')) {
        try {
            await fetch(`${API_BASE}/admin/exams/${id}`, { method: 'DELETE', credentials: 'include' });
            loadExams();
            loadResults();
        } catch (error) {
            alert('Error deleting exam');
        }
    }
}

// Open Questions Modal
function openQuestionsModal(examId) {
    document.getElementById('questionExamId').value = examId;
    document.getElementById('questionsContainer').innerHTML = '';
    addQuestionField();
    openModal('questionsModal');
}

function addQuestionField() {
    const container = document.getElementById('questionsContainer');
    const index = container.children.length;
    
    const html = `
        <div class="form-group" style="border: 1px solid #ddd; padding: 15px; margin-bottom: 15px; border-radius: 8px;">
            <h4>Question ${index + 1}</h4>
            <textarea name="questionText${index}" placeholder="Enter question text" required></textarea>
            <div class="form-row">
                <input type="text" name="optionA${index}" placeholder="Option A" required>
                <input type="text" name="optionB${index}" placeholder="Option B" required>
            </div>
            <div class="form-row">
                <input type="text" name="optionC${index}" placeholder="Option C" required>
                <input type="text" name="optionD${index}" placeholder="Option D" required>
            </div>
            <div class="form-row">
                <select name="correctAnswer${index}" required>
                    <option value="">Select Correct Answer</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                </select>
                <input type="number" name="marks${index}" placeholder="Marks" value="1" required>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
}

// Save Questions
document.getElementById('questionsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const examId = document.getElementById('questionExamId').value;
    const container = document.getElementById('questionsContainer');
    const questionCount = container.children.length;
    
    const questions = [];
    for (let i = 0; i < questionCount; i++) {
        questions.push({
            questionText: document.querySelector(`[name="questionText${i}"]`).value,
            optionA: document.querySelector(`[name="optionA${i}"]`).value,
            optionB: document.querySelector(`[name="optionB${i}"]`).value,
            optionC: document.querySelector(`[name="optionC${i}"]`).value,
            optionD: document.querySelector(`[name="optionD${i}"]`).value,
            correctAnswer: document.querySelector(`[name="correctAnswer${i}"]`).value,
            marks: parseInt(document.querySelector(`[name="marks${i}"]`).value),
            questionOrder: i + 1
        });
    }
    
    try {
        const response = await fetch(`${API_BASE}/admin/exams/${examId}/questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(questions)
        });
        
        if (response.ok) {
            closeModal('questionsModal');
            alert('Questions added successfully');
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to add questions');
        }
    } catch (error) {
        alert('Error adding questions');
    }
});

// Open Assign Modal
async function openAssignModal(examId) {
    document.getElementById('assignExamId').value = examId;
    
    try {
        const response = await fetch(`${API_BASE}/admin/students`, { credentials: 'include' });
        const students = await response.json();
        
        const container = document.getElementById('studentCheckboxes');
        container.innerHTML = students.map(s => `
            <div>
                <input type="checkbox" id="student${s.id}" value="${s.id}">
                <label for="student${s.id}">${s.name} (${s.username})</label>
            </div>
        `).join('');
        
        openModal('assignModal');
    } catch (error) {
        alert('Error loading students');
    }
}

// Assign Exam
document.getElementById('assignForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const examId = document.getElementById('assignExamId').value;
    const checkboxes = document.querySelectorAll('#studentCheckboxes input:checked');
    const studentIds = Array.from(checkboxes).map(cb => parseInt(cb.value));
    
    if (studentIds.length === 0) {
        alert('Please select at least one student');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/admin/exams/${examId}/assign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ studentIds })
        });
        
        if (response.ok) {
            closeModal('assignModal');
            alert('Exam assigned successfully');
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to assign exam');
        }
    } catch (error) {
        alert('Error assigning exam');
    }
});

// Load Results
async function loadResults() {
    const examId = document.getElementById('examFilter').value;
    if (!examId) return;
    
    try {
        const response = await fetch(`${API_BASE}/admin/exams/${examId}/results`, { credentials: 'include' });
        const results = await response.json();
        
        const tbody = document.getElementById('resultsTable');
        tbody.innerHTML = results.map(r => `
            <tr>
                <td>${r.student.name}</td>
                <td>${r.exam.title}</td>
                <td>${r.obtainedMarks}/${r.totalMarks}</td>
                <td>${r.percentage.toFixed(2)}%</td>
                <td>${r.grade}</td>
                <td>${new Date(r.submittedAt).toLocaleString()}</td>
            </tr>
        `).join('');
        
        updateChart(results);
    } catch (error) {
        console.error('Error loading results:', error);
    }
}

// Update Chart
function updateChart(results) {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    if (chart) {
        chart.destroy();
    }
    
    const labels = results.map(r => r.student.name);
    const percentages = results.map(r => r.percentage);
    
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Student Performance (%)',
                data: percentages,
                backgroundColor: percentages.map(p => p >= 50 ? '#28a745' : '#dc3545'),
                borderColor: '#667eea',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}
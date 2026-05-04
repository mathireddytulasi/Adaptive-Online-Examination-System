const API_BASE = 'http://localhost:8080/api';

let currentUser = null;
let currentExam = null;
let questions = [];
let currentQuestionIndex = 0;
let answers = {};
let timerInterval = null;
let timeRemaining = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUser = JSON.parse(user);
    if (currentUser.role !== 'STUDENT') {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('studentName').textContent = currentUser.name;
    loadAvailableExams();
    loadResults();
});

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Load Available Exams
async function loadAvailableExams() {
    try {
        const response = await fetch(`${API_BASE}/student/exams?studentId=${currentUser.id}`, { credentials: 'include' });
        const exams = await response.json();
        
        const tbody = document.getElementById('availableExamsTable');
        if (exams.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty">No exams assigned yet.</td></tr>';
            return;
        }

        tbody.innerHTML = exams.map(e => `
            <tr>
                <td>${e.title}</td>
                <td>${e.duration} min</td>
                <td>${new Date(e.dueDate).toLocaleDateString()}</td>
                <td>${e.totalMarks}</td>
                <td>
                    ${e.isSubmitted ? '<span class="status inactive">Submitted</span>' : 
                      e.isAvailable ? '<span class="status active">Available</span>' : 
                      '<span class="status pending">Upcoming</span>'}
                </td>
                <td>
                    ${!e.isSubmitted && e.isAvailable ? 
                        `<button class="btn-small" onclick="startExam(${e.id})">Start Exam</button>` : 
                        e.isSubmitted ? '<span>View Result</span>' : '-'}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading exams:', error);
    }
}

// Load Results
async function loadResults() {
    try {
        const response = await fetch(`${API_BASE}/student/results?studentId=${currentUser.id}`, { credentials: 'include' });
        const results = await response.json();
        
        const tbody = document.getElementById('resultsTable');
        if (results.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No results yet</td></tr>';
        } else {
            tbody.innerHTML = results.map(r => `
                <tr>
                    <td>${r.exam.title}</td>
                    <td>${r.obtainedMarks}/${r.totalMarks}</td>
                    <td>${r.percentage.toFixed(2)}%</td>
                    <td>${r.grade}</td>
                    <td>${new Date(r.submittedAt).toLocaleDateString()}</td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading results:', error);
    }
}

// Start Exam
async function startExam(examId) {
    try {
        // Load questions
        const response = await fetch(`${API_BASE}/student/exams/${examId}/questions?studentId=${currentUser.id}`, { credentials: 'include' });
        const data = await response.json();
        
        if (response.ok) {
            questions = data;
            currentExam = examId;
            currentQuestionIndex = 0;
            answers = {};
            
            // Load exam details
            const examResponse = await fetch(`${API_BASE}/admin/exams/${examId}`, { credentials: 'include' });
            const exam = await examResponse.json();
            
            document.getElementById('examTitle').textContent = exam.title;
            document.getElementById('examInfo').textContent = `Total Questions: ${questions.length} | Total Marks: ${exam.totalMarks}`;
            
            // Start timer
            timeRemaining = exam.duration * 60;
            startTimer();
            
            // Show exam page
            document.querySelector('.dashboard').style.display = 'none';
            document.getElementById('examPage').style.display = 'block';
            
            // Load saved answers if any
            await loadSavedAnswers();
            
            // Render first question
            renderQuestion();
        } else {
            alert(data.error || 'Failed to load exam');
        }
    } catch (error) {
        alert('Error loading exam');
    }
}

// Load saved answers
async function loadSavedAnswers() {
    try {
        const response = await fetch(`${API_BASE}/student/exams/${currentExam}/answers?studentId=${currentUser.id}`, { credentials: 'include' });
        const savedAnswers = await response.json();
        
        savedAnswers.forEach(answer => {
            answers[answer.questionId] = answer.selectedAnswer;
        });
    } catch (error) {
        console.error('Error loading saved answers:', error);
    }
}

// Render Question
function renderQuestion() {
    const question = questions[currentQuestionIndex];
    const container = document.getElementById('questionsContainer');
    
    container.innerHTML = `
        <div class="question">
            <div class="question-text">
                <strong>Q${currentQuestionIndex + 1}.</strong> ${question.questionText}
            </div>
            <div class="options">
                <div class="option ${answers[question.id] === 'A' ? 'selected' : ''}" onclick="selectAnswer('A')">
                    <input type="radio" name="answer" value="A" ${answers[question.id] === 'A' ? 'checked' : ''}>
                    <label>A) ${question.optionA}</label>
                </div>
                <div class="option ${answers[question.id] === 'B' ? 'selected' : ''}" onclick="selectAnswer('B')">
                    <input type="radio" name="answer" value="B" ${answers[question.id] === 'B' ? 'checked' : ''}>
                    <label>B) ${question.optionB}</label>
                </div>
                <div class="option ${answers[question.id] === 'C' ? 'selected' : ''}" onclick="selectAnswer('C')">
                    <input type="radio" name="answer" value="C" ${answers[question.id] === 'C' ? 'checked' : ''}>
                    <label>C) ${question.optionC}</label>
                </div>
                <div class="option ${answers[question.id] === 'D' ? 'selected' : ''}" onclick="selectAnswer('D')">
                    <input type="radio" name="answer" value="D" ${answers[question.id] === 'D' ? 'checked' : ''}>
                    <label>D) ${question.optionD}</label>
                </div>
            </div>
        </div>
    `;
    
    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
    document.getElementById('nextBtn').style.display = currentQuestionIndex === questions.length - 1 ? 'none' : 'inline-block';
    document.querySelector('.submit-btn').style.display = currentQuestionIndex === questions.length - 1 ? 'inline-block' : 'none';
}

// Select Answer
async function selectAnswer(option) {
    const question = questions[currentQuestionIndex];
    answers[question.id] = option;
    
    // Auto-save answer
    try {
        await fetch(`${API_BASE}/student/exams/${currentExam}/answers?studentId=${currentUser.id}`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: question.id,
                selectedAnswer: option
            })
        });
    } catch (error) {
        console.error('Error saving answer:', error);
    }
    
    renderQuestion();
}

// Navigation
function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
}

// Timer
function startTimer() {
    timerInterval = setInterval(() => {
        timeRemaining--;
        
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Voice alert for low time
        if (timeRemaining === 300) {
            speak('5 minutes remaining');
        } else if (timeRemaining === 60) {
            speak('1 minute remaining');
        } else if (timeRemaining === 0) {
            submitExam();
        }
    }, 1000);
}

// Submit Exam
async function submitExam() {
    if (confirm('Are you sure you want to submit the exam?')) {
        clearInterval(timerInterval);
        
        try {
            const response = await fetch(`${API_BASE}/student/exams/${currentExam}/submit?studentId=${currentUser.id}`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showResult(data.result);
            } else {
                alert(data.error || 'Failed to submit exam');
            }
        } catch (error) {
            alert('Error submitting exam');
        }
    }
}

// Show Result
function showResult(result) {
    document.getElementById('examPage').style.display = 'none';
    document.getElementById('resultPage').style.display = 'block';
    
    document.getElementById('resultExamTitle').textContent = currentExam ? 'Exam Completed' : '';
    document.getElementById('resultGrade').textContent = result.grade;
    document.getElementById('resultPercentage').textContent = result.percentage.toFixed(2) + '%';
    document.getElementById('totalMarks').textContent = result.totalMarks;
    document.getElementById('obtainedMarks').textContent = result.obtainedMarks;
    document.getElementById('correctAnswers').textContent = result.correctAnswers;
    document.getElementById('wrongAnswers').textContent = result.wrongAnswers;
}

// Back to Dashboard
function backToDashboard() {
    document.getElementById('resultPage').style.display = 'none';
    document.querySelector('.dashboard').style.display = 'block';
    currentExam = null;
    loadAvailableExams();
    loadResults();
}

// Speech Synthesis
function speak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
    }
}

// Tab switch detection
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        speak('Warning: You have switched tabs. This may be recorded.');
    }
});
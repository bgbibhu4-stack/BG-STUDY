// Quiz Data (MCQs)
const quizData = [
    {
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correct: 2 // Index of correct answer
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is 2 + 2?",
        options: ["3", "4", "5", "22"],
        correct: 1
    },
    {
        question: "Who wrote 'Romeo and Juliet'?",
        options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
        correct: 1
    },
    {
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        correct: 3
    }
];

// Quiz State
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];

// Elements
const quizStartSection = document.getElementById('quiz-start');
const quizContainer = document.getElementById('quiz-container');
const quizResults = document.getElementById('quiz-results');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const currentQNum = document.getElementById('current-question-num');
const totalQNum = document.getElementById('total-questions');
const totalQCountStart = document.getElementById('total-questions-count');
const progressBar = document.getElementById('progress-bar');
const scoreDisplay = document.getElementById('score-display');
const scoreMessage = document.getElementById('score-message');

// Initialize Display
totalQNum.textContent = quizData.length;
totalQCountStart.textContent = quizData.length;

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];

    quizStartSection.classList.add('hidden');
    quizResults.classList.add('hidden');
    quizContainer.classList.remove('hidden');

    loadQuestion();
}

function loadQuestion() {
    const data = quizData[currentQuestionIndex];

    // Update Progress
    currentQNum.textContent = currentQuestionIndex + 1;
    const progress = ((currentQuestionIndex) / quizData.length) * 100;
    progressBar.style.width = `${progress}%`;

    // Render Question
    questionText.textContent = data.question;

    // Render Options
    optionsContainer.innerHTML = '';
    nextBtn.classList.add('hidden');

    data.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = `w-full text-left p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all quiz-option flex justify-between items-center group`;
        btn.innerHTML = `
            <span class="font-medium">${opt}</span>
            <div class="w-6 h-6 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center group-hover:border-primary">
                <div class="w-3 h-3 rounded-full bg-primary transform scale-0 transition-transform"></div>
            </div>
        `;
        btn.onclick = () => selectOption(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function selectOption(index, btnElement) {
    // Disable all options
    const allOptions = optionsContainer.querySelectorAll('button');
    allOptions.forEach(btn => {
        btn.disabled = true;
        btn.classList.add('disabled', 'opacity-70', 'cursor-not-allowed');
    });

    const correctIndex = quizData[currentQuestionIndex].correct;
    userAnswers.push(index);

    // Highlight selected
    if (index === correctIndex) {
        score++;
        btnElement.classList.add('correct', 'border-green-500');
        btnElement.querySelector('.bg-primary').classList.replace('bg-primary', 'bg-green-500');
        btnElement.querySelector('.scale-0').classList.remove('scale-0');
        // Add checkmark icon
        const icon = document.createElement('i');
        icon.className = 'fa-solid fa-check text-green-500 ml-2';
        btnElement.firstElementChild.appendChild(icon);
    } else {
        btnElement.classList.add('incorrect', 'border-red-500');
        btnElement.querySelector('.bg-primary').classList.replace('bg-primary', 'bg-red-500');
        btnElement.querySelector('.scale-0').classList.remove('scale-0');

        // Show correct answer
        const correctBtn = allOptions[correctIndex];
        correctBtn.classList.add('correct', 'border-green-500');
    }

    nextBtn.classList.remove('hidden');
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizData.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizContainer.classList.add('hidden');
    quizResults.classList.remove('hidden');

    const percentage = (score / quizData.length) * 100;
    scoreDisplay.textContent = `${score}/${quizData.length}`;

    // Draw simple chart logic or message
    if (percentage === 100) {
        scoreMessage.textContent = "Perfect! You're a genius!";
    } else if (percentage >= 70) {
        scoreMessage.textContent = "Great job! You passed.";
    } else {
        scoreMessage.textContent = "Keep practicing. You can do it!";
    }
}

function resetQuiz() {
    startQuiz();
}

/*******************************
 * EMAILJS CONFIGURATION
 *******************************/
const EMAILJS_SERVICE_ID = 'service_45p9r7o';
const EMAILJS_TEMPLATE_ID = 'template_dd60vub';
const EMAILJS_PUBLIC_KEY = 'GmwIaMFjXADdpoK2c';

emailjs.init(EMAILJS_PUBLIC_KEY);

/*******************************
 * DOM ELEMENTS
 *******************************/
const emailInput = document.getElementById('email-input');
const paragraphDisplay = document.getElementById('paragraph-display');
const typingInput = document.getElementById('typing-input');
const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const resultsSection = document.getElementById('results-section');
const wpmResult = document.getElementById('wpm-result');
const accuracyResult = document.getElementById('accuracy-result');
const wordsResult = document.getElementById('words-result');
const timeResult = document.getElementById('time-result');
const emailStatus = document.getElementById('email-status');

/*******************************
 * STATE
 *******************************/
let timeRemaining = 60;
let timerInterval = null;
let isTestActive = false;
const referenceText = paragraphDisplay.textContent.trim();

/*******************************
 * START TEST
 *******************************/
startBtn.addEventListener('click', () => {
    if (!emailInput.value.trim()) {
        alert('Please enter your email.');
        return;
    }

    isTestActive = true;
    timeRemaining = 60;
    typingInput.value = '';
    typingInput.disabled = false;
    typingInput.focus();
    startBtn.disabled = true;
    resultsSection.classList.add('hidden');
    emailStatus.textContent = '';

    timerDisplay.textContent = timeRemaining;

    timerInterval = setInterval(() => {
        timeRemaining--;
        timerDisplay.textContent = timeRemaining;

        if (timeRemaining <= 10) {
            timerDisplay.classList.add('warning');
        }

        if (timeRemaining <= 0) {
            endTest();
        }
    }, 1000);
});

/*******************************
 * END TEST
 *******************************/
function endTest() {
    clearInterval(timerInterval);
    isTestActive = false;
    typingInput.disabled = true;
    startBtn.disabled = false;
    timerDisplay.classList.remove('warning');

    const userInput = typingInput.value.trim();
    const metrics = calculateMetrics(userInput);

    displayResults(metrics);
    sendEmail(metrics);
}

/*******************************
 * CALCULATE METRICS
 *******************************/
function calculateMetrics(userInput) {
    const wordsTyped = userInput.split(/\s+/).filter(Boolean).length;
    const wpm = wordsTyped;

    let correctChars = 0;
    for (let i = 0; i < Math.min(userInput.length, referenceText.length); i++) {
        if (userInput[i] === referenceText[i]) {
            correctChars++;
        }
    }

    const accuracy = Math.max(
        0,
        Math.round((correctChars / referenceText.length) * 100)
    );

    return {
        wpm,
        accuracy,
        totalWords: wordsTyped,
        timeTaken: 60
    };
}

/*******************************
 * DISPLAY RESULTS
 *******************************/
function displayResults(metrics) {
    wpmResult.textContent = metrics.wpm;
    accuracyResult.textContent = metrics.accuracy + '%';
    wordsResult.textContent = metrics.totalWords;
    timeResult.textContent = metrics.timeTaken + ' seconds';

    resultsSection.classList.remove('hidden');
}

/*******************************
 * SEND EMAIL
 *******************************/
function sendEmail(metrics) {
    emailStatus.textContent = 'Sending results...';
    emailStatus.className = 'email-status sending';

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_email: emailInput.value.trim(),
        wpm: metrics.wpm,
        accuracy: metrics.accuracy + '%',
        total_words: metrics.totalWords,
        test_duration: metrics.timeTaken + ' seconds',
        from_name: 'Typing Speed Test'
    })
    .then(() => {
        emailStatus.textContent = '✅ Results sent to your email!';
        emailStatus.className = 'email-status success';
    })
    .catch(err => {
        console.error(err);
        emailStatus.textContent = '❌ Failed to send email.';
        emailStatus.className = 'email-status error';
    });
}

/*******************************
 * PREVENT TYPING WHEN INACTIVE
 *******************************/
typingInput.addEventListener('keydown', e => {
    if (!isTestActive) e.preventDefault();
});

"use strict";

const TOTAL_QUIZ_QUESTIONS = 10;

const NUMBER_WORDS_TO_NINETEEN = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen"
];

const TENS_WORDS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety"
];

const PLURAL_MULTIPLIER_WORDS = [
  "",
  "ones",
  "twos",
  "threes",
  "fours",
  "fives",
  "sixes",
  "sevens",
  "eights",
  "nines",
  "tens"
];

const state = {
  selectedTable: 2,
  practiceQuestion: null,
  quizQuestions: [],
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: false
};

const elements = {
  brand: document.querySelector(".brand"),
  sections: document.querySelectorAll(".app-section"),
  navButtons: document.querySelectorAll(".nav-button"),
  learnButtons: document.querySelector("#learn-table-buttons"),
  learningArea: document.querySelector("#learning-area"),
  learningTitle: document.querySelector("#learning-title"),
  multiplicationTable: document.querySelector("#multiplication-table"),
  speakTable: document.querySelector("#speak-table"),
  stopSpeaking: document.querySelector("#stop-speaking"),
  practiceTable: document.querySelector("#practice-table"),
  practiceQuestion: document.querySelector("#practice-question"),
  practiceForm: document.querySelector("#practice-form"),
  practiceAnswer: document.querySelector("#practice-answer"),
  practiceFeedback: document.querySelector("#practice-feedback"),
  checkPractice: document.querySelector("#check-practice"),
  nextPractice: document.querySelector("#next-practice"),
  quizSetup: document.querySelector("#quiz-setup"),
  quizModeInputs: document.querySelectorAll('input[name="quiz-mode"]'),
  quizTableChoice: document.querySelector("#quiz-table-choice"),
  quizTable: document.querySelector("#quiz-table"),
  startQuiz: document.querySelector("#start-quiz"),
  quizPlay: document.querySelector("#quiz-play"),
  quizResult: document.querySelector("#quiz-result"),
  quizProgress: document.querySelector("#quiz-progress"),
  quizScore: document.querySelector("#quiz-score"),
  progressBar: document.querySelector("#progress-bar"),
  quizQuestion: document.querySelector("#quiz-question"),
  quizForm: document.querySelector("#quiz-form"),
  quizAnswer: document.querySelector("#quiz-answer"),
  checkQuiz: document.querySelector("#check-quiz"),
  quizFeedback: document.querySelector("#quiz-feedback"),
  nextQuiz: document.querySelector("#next-quiz"),
  resultIcon: document.querySelector("#result-icon"),
  finalScore: document.querySelector("#final-score"),
  resultMessage: document.querySelector("#result-message"),
  restartQuiz: document.querySelector("#restart-quiz")
};

function createNumberControls() {
  const selectOptions = [];

  for (let number = 1; number <= 10; number += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "number-button";
    button.textContent = number;
    button.dataset.table = number;
    button.setAttribute("aria-label", `Learn the ${number} times table`);
    elements.learnButtons.appendChild(button);

    const option = document.createElement("option");
    option.value = number;
    option.textContent = number;
    selectOptions.push(option);
  }

  selectOptions.forEach((option) => {
    elements.practiceTable.appendChild(option.cloneNode(true));
    elements.quizTable.appendChild(option.cloneNode(true));
  });

  elements.practiceTable.value = state.selectedTable;
  elements.quizTable.value = state.selectedTable;
}

// Render all ten facts for the chosen multiplication table.
function renderMultiplicationTable(tableNumber) {
  state.selectedTable = Number(tableNumber);
  elements.learningTitle.textContent = `The ${state.selectedTable} Times Table`;
  elements.multiplicationTable.replaceChildren();

  for (let multiplier = 1; multiplier <= 10; multiplier += 1) {
    const row = document.createElement("div");
    row.className = "table-row";
    row.innerHTML = `
      <span>${state.selectedTable}</span>
      <span aria-hidden="true">×</span>
      <span>${multiplier}</span>
      <span aria-hidden="true">=</span>
      <span class="result">${state.selectedTable * multiplier}</span>
    `;
    row.setAttribute(
      "aria-label",
      `${state.selectedTable} times ${multiplier} equals ${state.selectedTable * multiplier}`
    );
    elements.multiplicationTable.appendChild(row);
  }

  document.querySelectorAll(".number-button").forEach((button) => {
    const selected = Number(button.dataset.table) === state.selectedTable;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", selected);
  });
}

function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeQuestion(tableNumber) {
  const multiplier = randomInteger(1, 10);
  return {
    table: tableNumber,
    multiplier,
    answer: tableNumber * multiplier
  };
}

function questionText(question) {
  return `${question.table} × ${question.multiplier} = ?`;
}

function setFeedback(element, message, type = "") {
  element.textContent = message;
  element.className = type ? `feedback ${type}` : "feedback";
}

// Create a fresh practice question from the selected table.
function generatePracticeQuestion() {
  state.practiceQuestion = makeQuestion(Number(elements.practiceTable.value));
  elements.practiceQuestion.textContent = questionText(state.practiceQuestion);
  elements.practiceAnswer.value = "";
  elements.practiceAnswer.disabled = false;
  elements.checkPractice.disabled = false;
  elements.nextPractice.hidden = true;
  setFeedback(elements.practiceFeedback, "");
  elements.practiceAnswer.focus();
}

// Check a practice answer and explain the result with words and color.
function checkPracticeAnswer(event) {
  event.preventDefault();
  const enteredAnswer = elements.practiceAnswer.value.trim();

  if (enteredAnswer === "") {
    setFeedback(elements.practiceFeedback, "Please type an answer first.", "prompt");
    elements.practiceAnswer.focus();
    return;
  }

  const isCorrect = Number(enteredAnswer) === state.practiceQuestion.answer;
  const message = isCorrect
    ? "✓ Great job! You got it right!"
    : `✗ Try again next time! The correct answer is ${state.practiceQuestion.answer}.`;

  setFeedback(elements.practiceFeedback, message, isCorrect ? "correct" : "wrong");
  elements.practiceAnswer.disabled = true;
  elements.checkPractice.disabled = true;
  elements.nextPractice.hidden = false;
  elements.nextPractice.focus();
}

function getQuizMode() {
  return document.querySelector('input[name="quiz-mode"]:checked').value;
}

// Prepare ten questions for either one table or a mix of all tables.
function startQuiz() {
  const mode = getQuizMode();
  const selectedQuizTable = Number(elements.quizTable.value);

  state.quizQuestions = Array.from({ length: TOTAL_QUIZ_QUESTIONS }, () => {
    const table = mode === "mixed" ? randomInteger(1, 10) : selectedQuizTable;
    return makeQuestion(table);
  });
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizAnswered = false;

  elements.quizSetup.hidden = true;
  elements.quizResult.hidden = true;
  elements.quizPlay.hidden = false;
  showQuizQuestion();
}

function showQuizQuestion() {
  const currentQuestion = state.quizQuestions[state.quizIndex];
  const questionNumber = state.quizIndex + 1;

  elements.quizProgress.textContent = `Question ${questionNumber} of ${TOTAL_QUIZ_QUESTIONS}`;
  elements.quizScore.textContent = `Score: ${state.quizScore}`;
  elements.progressBar.style.width = `${questionNumber * 10}%`;
  elements.quizQuestion.textContent = questionText(currentQuestion);
  elements.quizAnswer.value = "";
  elements.quizAnswer.disabled = false;
  elements.checkQuiz.disabled = false;
  elements.nextQuiz.hidden = true;
  elements.nextQuiz.textContent =
    questionNumber === TOTAL_QUIZ_QUESTIONS ? "See My Score" : "Next Question";
  setFeedback(elements.quizFeedback, "");
  state.quizAnswered = false;
  elements.quizAnswer.focus();
}

function checkQuizAnswer(event) {
  event.preventDefault();

  if (state.quizAnswered) {
    return;
  }

  const enteredAnswer = elements.quizAnswer.value.trim();
  if (enteredAnswer === "") {
    setFeedback(elements.quizFeedback, "Please type an answer first.", "prompt");
    elements.quizAnswer.focus();
    return;
  }

  const currentQuestion = state.quizQuestions[state.quizIndex];
  const isCorrect = Number(enteredAnswer) === currentQuestion.answer;
  state.quizAnswered = true;

  if (isCorrect) {
    state.quizScore += 1;
    setFeedback(elements.quizFeedback, "✓ Great job! That is correct.", "correct");
  } else {
    setFeedback(
      elements.quizFeedback,
      `✗ Good try! The correct answer is ${currentQuestion.answer}.`,
      "wrong"
    );
  }

  elements.quizScore.textContent = `Score: ${state.quizScore}`;
  elements.quizAnswer.disabled = true;
  elements.checkQuiz.disabled = true;
  elements.nextQuiz.hidden = false;
  elements.nextQuiz.focus();
}

// Move forward until all ten quiz questions have been answered.
function moveToNextQuizQuestion() {
  if (!state.quizAnswered) {
    return;
  }

  if (state.quizIndex < TOTAL_QUIZ_QUESTIONS - 1) {
    state.quizIndex += 1;
    showQuizQuestion();
  } else {
    showFinalScore();
  }
}

// Display a reward matched to the child's final score.
function showFinalScore() {
  let icon = "🌱";
  let message = "Keep practicing. You are learning more every time!";

  if (state.quizScore === 10) {
    icon = "🏆";
    message = "Perfect score! You are a multiplication superstar!";
  } else if (state.quizScore >= 8) {
    icon = "⭐";
    message = "Amazing work! You earned a bright math star!";
  } else if (state.quizScore >= 5) {
    icon = "🎉";
    message = "Well done! Your math skills are growing strong!";
  }

  elements.quizPlay.hidden = true;
  elements.quizResult.hidden = false;
  elements.resultIcon.textContent = icon;
  elements.finalScore.textContent = `You scored ${state.quizScore} out of ${TOTAL_QUIZ_QUESTIONS}.`;
  elements.resultMessage.textContent = message;
  elements.restartQuiz.focus();
}

function numberToWords(number) {
  if (number < 20) {
    return NUMBER_WORDS_TO_NINETEEN[number];
  }

  if (number === 100) {
    return "one hundred";
  }

  const tens = Math.floor(number / 10);
  const ones = number % 10;
  return ones === 0
    ? TENS_WORDS[tens]
    : `${TENS_WORDS[tens]} ${NUMBER_WORDS_TO_NINETEEN[ones]}`;
}

// Read the selected table aloud using the browser's built-in voice.
function speakSelectedTable() {
  if (!("speechSynthesis" in window)) {
    alert("Sorry, speaking is not supported in this browser.");
    return;
  }

  stopSpeaking();
  const sentences = Array.from({ length: 10 }, (_, index) => {
    const multiplier = index + 1;
    const tableWord = numberToWords(state.selectedTable);
    const multiplierWord = PLURAL_MULTIPLIER_WORDS[multiplier];
    const answerWord = numberToWords(state.selectedTable * multiplier);
    return `${tableWord} ${multiplierWord} are ${answerWord}.`;
  });
  const utterance = new SpeechSynthesisUtterance(sentences.join(" "));
  utterance.rate = 0.85;
  utterance.pitch = 1.05;
  window.speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function showSection(sectionId) {
  stopSpeaking();
  elements.sections.forEach((section) => {
    const isActive = section.id === sectionId;
    section.hidden = !isActive;
    section.classList.toggle("active", isActive);
  });
  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === sectionId);
  });

  if (sectionId === "practice") {
    generatePracticeQuestion();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetQuizSetup() {
  elements.quizResult.hidden = true;
  elements.quizPlay.hidden = true;
  elements.quizSetup.hidden = false;
  elements.startQuiz.focus();
}

function initializeApp() {
  createNumberControls();
  renderMultiplicationTable(state.selectedTable);
  generatePracticeQuestion();

  elements.learnButtons.addEventListener("click", (event) => {
    const button = event.target.closest(".number-button");
    if (!button) {
      return;
    }
    renderMultiplicationTable(Number(button.dataset.table));
    elements.learningArea.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  elements.navButtons.forEach((button) => {
    button.addEventListener("click", () => showSection(button.dataset.section));
  });
  elements.brand.addEventListener("click", (event) => {
    event.preventDefault();
    showSection("home");
  });

  elements.speakTable.addEventListener("click", speakSelectedTable);
  elements.stopSpeaking.addEventListener("click", stopSpeaking);
  elements.practiceTable.addEventListener("change", generatePracticeQuestion);
  elements.practiceForm.addEventListener("submit", checkPracticeAnswer);
  elements.nextPractice.addEventListener("click", generatePracticeQuestion);
  elements.quizModeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      elements.quizTableChoice.hidden = getQuizMode() === "mixed";
    });
  });
  elements.startQuiz.addEventListener("click", startQuiz);
  elements.quizForm.addEventListener("submit", checkQuizAnswer);
  elements.nextQuiz.addEventListener("click", moveToNextQuizQuestion);
  elements.restartQuiz.addEventListener("click", resetQuizSetup);
  window.addEventListener("beforeunload", stopSpeaking);
}

initializeApp();

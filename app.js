const lessons = [
  {
    title: "Python building blocks",
    subtitle: "Variables & lists",
    icon: "🧩",
    badge: "LEVEL 1 · THE BASICS",
    heading: "Give your AI some data",
    description: "AI learns from examples. In Python, we can keep a group of examples in a list. How many weather examples are here?",
    code: '<span class="code-comment"># Example weather data</span>\n<span class="code-purple">weather</span> = [<span class="code-green">"sunny"</span>, <span class="code-green">"rainy"</span>]',
    answers: ["1 example", "2 examples", "3 examples"],
    correct: 1,
    success: "That's it! A list is a handy way to give an AI lots of examples.",
    hint: "Count the items inside the square brackets."
  },
  {
    title: "Teach it a pattern",
    subtitle: "If statements",
    icon: "🔎",
    badge: "LEVEL 2 · FIND PATTERNS",
    heading: "Help the model make a guess",
    description: "A simple AI can use a rule to sort things. Which Python condition says a confidence score must be at least 0.7?",
    code: '<span class="code-purple">confidence</span> = <span class="code-green">0.82</span>\n<span class="code-comment"># Is this guess confident enough?</span>',
    answers: ["confidence < 0.7", "confidence == 0.7", "confidence >= 0.7"],
    correct: 2,
    success: "Nice! >= means “greater than or equal to”—a useful threshold for a prediction.",
    hint: "Look for the operator meaning “at least”."
  },
  {
    title: "Make AI learn",
    subtitle: "Loops & examples",
    icon: "🤖",
    badge: "LEVEL 3 · TRAINING TIME",
    heading: "Learn from every example",
    description: "Training means showing a model lots of examples. Which line starts a Python loop that visits each example?",
    code: '<span class="code-purple">examples</span> = [<span class="code-green">"🐱"</span>, <span class="code-green">"🐶"</span>]\n<span class="code-comment"># Show the model each one</span>',
    answers: ["for example in examples:", "if example = examples:", "repeat examples:"],
    correct: 0,
    success: "You did it! A loop lets Python work through the examples one by one.",
    hint: "Python uses “for … in …” to visit each item in a collection."
  }
];

const storageKey = "py-quest-progress-v1";
const lessonList = document.querySelector("#lesson-list");
const challenge = document.querySelector("#challenge");
const xpCount = document.querySelector("#xp-count");
const lessonCount = document.querySelector("#lesson-count");
let progress = loadProgress();
let activeLesson = lessons.findIndex((_, index) => !progress.completedLessons.includes(index));
if (activeLesson < 0) activeLesson = lessons.length - 1;
let answeredCorrectly = false;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.completedLessons)) {
      return {
        completedLessons: saved.completedLessons.filter((index) =>
          Number.isInteger(index) && index >= 0 && index < lessons.length
        ),
        xp: Number.isInteger(saved.xp) && saved.xp >= 0 ? saved.xp : 0
      };
    }
  } catch {
    // Continue with fresh progress when storage is unavailable or malformed.
  }
  return { completedLessons: [], xp: 0 };
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The lesson remains usable when the browser blocks local storage.
  }
}

function render() {
  xpCount.textContent = `${progress.xp} XP`;
  lessonCount.textContent = `${progress.completedLessons.length} / ${lessons.length} done`;

  lessonList.innerHTML = lessons.map((lesson, index) => {
    const complete = progress.completedLessons.includes(index);
    const state = complete ? "✓" : String(index + 1).padStart(2, "0");
    return `<button class="lesson-card${index === activeLesson ? " active" : ""}${complete ? " completed" : ""}" type="button" data-lesson="${index}" aria-pressed="${index === activeLesson}">
      <span class="lesson-number" aria-hidden="true">${state}</span>
      <span class="lesson-info"><strong>${lesson.icon} ${lesson.title}</strong><span>${lesson.subtitle}${complete ? " · Complete" : ""}</span></span>
    </button>`;
  }).join("");

  const lesson = lessons[activeLesson];
  const isComplete = progress.completedLessons.includes(activeLesson);
  challenge.innerHTML = `
    <div class="challenge-top">
      <span class="challenge-tag">✨ ${lesson.badge}</span>
      <span class="lesson-count">+20 XP</span>
    </div>
    <h3>${lesson.heading}</h3>
    <p>${lesson.description}</p>
    <pre class="code-block"><code>${lesson.code}</code></pre>
    <div class="answer-list" role="group" aria-label="Choose an answer">
      ${lesson.answers.map((answer, index) => `<button class="answer-button" type="button" data-answer="${index}"${isComplete ? " disabled" : ""}><span class="answer-key">${String.fromCharCode(65 + index)}</span><span>${answer}</span></button>`).join("")}
    </div>
    <p class="feedback${isComplete ? " success" : ""}" role="status">${isComplete ? lesson.success : ""}</p>
    ${isComplete && activeLesson < lessons.length - 1 ? '<button class="next-button" type="button" data-next>Next lesson <span aria-hidden="true">→</span></button>' : ""}
    ${isComplete && activeLesson === lessons.length - 1 ? '<p class="feedback success">🎉 Quest complete! You’re ready to build with Python.</p>' : ""}
  `;
}

lessonList.addEventListener("click", (event) => {
  const card = event.target.closest("[data-lesson]");
  if (!card) return;
  activeLesson = Number(card.dataset.lesson);
  answeredCorrectly = false;
  render();
});

challenge.addEventListener("click", (event) => {
  const next = event.target.closest("[data-next]");
  if (next) {
    activeLesson = Math.min(activeLesson + 1, lessons.length - 1);
    answeredCorrectly = false;
    render();
    document.querySelector("#challenge").scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }

  const button = event.target.closest("[data-answer]");
  if (!button || answeredCorrectly) return;
  const selected = Number(button.dataset.answer);
  const lesson = lessons[activeLesson];
  const feedback = challenge.querySelector(".feedback");
  if (selected !== lesson.correct) {
    button.classList.add("incorrect");
    feedback.textContent = `Not quite! ${lesson.hint}`;
    feedback.className = "feedback try-again";
    return;
  }

  answeredCorrectly = true;
  button.classList.add("correct");
  challenge.querySelectorAll("[data-answer]").forEach((answer) => { answer.disabled = true; });
  feedback.textContent = lesson.success;
  feedback.className = "feedback success";
  progress.completedLessons = [...new Set([...progress.completedLessons, activeLesson])];
  progress.xp += 20;
  saveProgress();
  render();
});

render();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

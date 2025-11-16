/* ============================================================
   CODELEARN - FINAL SCRIPT WITH:
   ✔ Loader Animation
   ✔ Toast Notification
   ✔ Skulpt Code Runner
   ✔ Sidebar Lesson Navigation
   ✔ Lesson Completion Modal
   ✔ Progress Bar for Quiz
   ✔ Quiz System
===============================================================*/


/* -------------------------------------------
   🔔 TOAST / SNACKBAR
------------------------------------------- */
function showToast(msg = "Code executed successfully ✔️") {
    const toast = document.getElementById("toast");
    toast.innerText = msg;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}



/* ============================================================
   📘 LEARN PAGE (LESSONS + SIDEBAR + MODAL + RUN CODE)
=============================================================== */
if (document.querySelector("#lesson-title")) {

    let lessons = [];
    let index = 0;

    // Load lessons with loader animation
    async function loadLessons() {
        const res = await fetch("/api/lessons");
        lessons = await res.json();

        // Build Sidebar
        buildSidebar();

        // Hide loader → Show lesson area
        document.getElementById("lesson-loader").style.display = "none";
        document.getElementById("lesson-area").style.display = "grid";

        showLesson(0);
    }

    /* ------------------------------
       🟣 Sidebar Lesson Navigation
    ------------------------------ */
    function buildSidebar() {
        const list = document.getElementById("lesson-list");
        if (!list) return; // if sidebar not present

        list.innerHTML = "";

        lessons.forEach((l, i) => {
            const li = document.createElement("li");
            li.innerText = l.title;

            li.onclick = () => {
                index = i;
                showLesson(index);

                document.querySelectorAll("#lesson-list li")
                    .forEach(el => el.classList.remove("active"));
                li.classList.add("active");
            };

            list.appendChild(li);
        });
    }


    /* ------------------------------
       📘 Display Lesson
    ------------------------------ */
    function showLesson(i) {
        index = Math.max(0, Math.min(i, lessons.length - 1));
        const lesson = lessons[index];

        document.getElementById("lesson-title").innerText = lesson.title;
        document.getElementById("lesson-content").innerText = lesson.content;
        document.getElementById("code-area").value = lesson.example_code;
        document.getElementById("output-box").innerText = "";

        // Highlight active lesson in sidebar
        if (document.querySelector("#lesson-list")) {
            document.querySelectorAll("#lesson-list li")
                .forEach((el, idx) => el.classList.toggle("active", idx === index));
        }
    }


    /* ------------------------------
       🎉 Lesson Completion Modal
    ------------------------------ */
    function showCompletionModal(lesson) {
        const modal = document.getElementById("lesson-modal");
        if (!modal) return;

        document.getElementById("modal-lesson-name").innerText =
            `"${lesson.title}" completed 🎉`;

        modal.style.display = "flex";
    }

    if (document.getElementById("close-modal")) {
        document.getElementById("close-modal").onclick = () => {
            document.getElementById("lesson-modal").style.display = "none";
        };
    }


    /* ------------------------------
       🔀 Navigation Buttons
    ------------------------------ */
    document.getElementById("next-btn").onclick = () => {
        const justCompleted = lessons[index];
        showCompletionModal(justCompleted);

        setTimeout(() => {
            showLesson(index + 1);
        }, 150);
    };

    document.getElementById("prev-btn").onclick = () => showLesson(index - 1);


    /* ------------------------------
       ▶ Run Code using Skulpt
    ------------------------------ */
    document.getElementById("run-btn").onclick = () => {
        const code = document.getElementById("code-area").value;
        runSkulpt(code);
    };

    function outf(text) {
        document.getElementById("output-box").innerText += text;
    }

    function builtinRead(x) {
        if (!Sk.builtinFiles || !Sk.builtinFiles["files"][x]) {
            throw `File not found: '${x}'`;
        }
        return Sk.builtinFiles["files"][x];
    }

    function runSkulpt(code) {
        document.getElementById("output-box").innerText = "";

        Sk.configure({ output: outf, read: builtinRead });

        Sk.misceval
            .asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true))
            .then(() => showToast())
            .catch(err => {
                document.getElementById("output-box").innerText = err.toString();
            });
    }

    loadLessons();
}



/* ============================================================
   🧠 QUIZ PAGE (QUESTIONS + SCORING + PROGRESS BAR)
=============================================================== */
if (document.querySelector("#quiz-area")) {

    let questions = [];
    let qIndex = 0;
    let score = 0;
    let selectedOption = -1;
    let answered = false;


    /* ------------------------------
       🚀 Load Quiz Questions
    ------------------------------ */
    async function loadQuiz() {
        const res = await fetch("/api/quiz");
        questions = await res.json();
        showQuestion();
        updateProgressBar();
    }


    /* ------------------------------
       📊 Update Progress Bar
    ------------------------------ */
    function updateProgressBar() {
        const percent = (qIndex / questions.length) * 100;
        document.getElementById("quiz-progress-fill").style.width = percent + "%";
    }


    /* ------------------------------
       🧠 Show Question
    ------------------------------ */
    function showQuestion() {
        selectedOption = -1;
        answered = false;

        const q = questions[qIndex];

        document.getElementById("q-text").innerText = q.question;
        document.getElementById("feedback").innerText = "";
        document.getElementById("quiz-progress").innerText =
            `Question ${qIndex + 1} of ${questions.length}`;

        const optionsBox = document.getElementById("options");
        optionsBox.innerHTML = "";

        q.options.forEach((opt, i) => {
            const div = document.createElement("div");
            div.className = "option";
            div.innerText = opt;

            div.onclick = () => {
                if (answered) return;
                document.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
                div.classList.add("selected");
                selectedOption = i;
            };

            optionsBox.appendChild(div);
        });

        updateProgressBar();
    }


    /* ------------------------------
       ✔ Submit Answer
    ------------------------------ */
    document.getElementById("submit-btn").onclick = () => {
        if (answered || selectedOption === -1) return;

        answered = true;
        const correct = questions[qIndex].answer_index;

        const fb = document.getElementById("feedback");

        if (selectedOption === correct) {
            score++;
            fb.innerText = "Correct!";
            fb.dataset.type = "success";
        } else {
            fb.innerText = "Wrong!";
            fb.dataset.type = "error";
        }
    };


    /* ------------------------------
       ⏭ Next Question
    ------------------------------ */
    document.getElementById("next-q-btn").onclick = () => {
        if (qIndex + 1 >= questions.length) return finishQuiz();

        qIndex++;
        showQuestion();
        updateProgressBar();
    };


    /* ------------------------------
       🏁 Finish Quiz
    ------------------------------ */
    function finishQuiz() {
        document.getElementById("question-box").style.display = "none";
        document.getElementById("score-box").style.display = "block";

        document.getElementById("final-score").innerText =
            `You scored ${score} out of ${questions.length}`;
    }

    loadQuiz();
}

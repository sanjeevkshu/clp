(() => {
  "use strict";
  const one = (root, selector) => root.querySelector(selector);
  const text = (node, value) => { node.textContent = value == null ? "" : String(value); };
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-video-toggle]").forEach((button) => {
      const video = button.closest(".clp-video-banner")?.querySelector("video");
      if (!video) { button.hidden = true; return; }
      const fallbackToPoster = () => { video.pause(); video.hidden = true; video.removeAttribute("autoplay"); button.hidden = true; };
      video.addEventListener("error", fallbackToPoster);
      video.addEventListener("abort", fallbackToPoster);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (reduceMotion.matches) { video.pause(); button.hidden = true; return; }
      if (video.autoplay) { const autoplayAttempt = video.play(); if (autoplayAttempt && typeof autoplayAttempt.catch === "function") autoplayAttempt.catch(fallbackToPoster); }
      button.addEventListener("click", () => {
        if (video.paused) {
          const attempt = video.play();
          if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
          button.textContent = "Pause background video";
          button.setAttribute("aria-pressed", "false");
        } else {
          video.pause();
          button.textContent = "Play background video";
          button.setAttribute("aria-pressed", "true");
        }
      });
      reduceMotion.addEventListener?.("change", (event) => { if (event.matches) video.pause(); });
    });

    document.querySelectorAll("[data-clp-quiz]").forEach(async (root) => {
      const status = one(root, "[data-quiz-status]");
      const app = one(root, "[data-quiz-app]");
      const selector = one(root, "[data-quiz-selector]");
      const player = one(root, "[data-quiz-player]");
      const results = one(root, "[data-quiz-results]");
      const category = one(root, "[data-quiz-category]");
      const article = one(root, "[data-quiz-article]");
      const state = { data: null, quiz: null, index: 0, answers: [], categoryId: null };
      const button = (s) => one(root, s);
      try {
        const response = await fetch(root.dataset.quizSrc, { credentials: "same-origin" });
        if (!response.ok) throw new Error("Quiz data could not be loaded.");
        const data = await response.json();
        if (data.schemaVersion !== "1.0" || !Array.isArray(data.categories) || !Array.isArray(data.quizzes)) throw new Error("Quiz data has an unsupported format.");
        state.data = data;
        app.hidden = false;
        status.hidden = true;
        const loadQuiz = async (record) => {
          if (!record || record.status !== "published") throw new Error("This quiz is not published.");
          const registryUrl = new URL(root.dataset.quizSrc, window.location.href);
          const quizUrl = new URL(record.quizFile, registryUrl);
          const res = await fetch(quizUrl, { credentials: "same-origin" });
          if (!res.ok) throw new Error("This quiz is temporarily unavailable.");
          const quiz = await res.json();
          if (quiz.status !== "published" || !Array.isArray(quiz.questions) || quiz.questions.length < 10) throw new Error("This quiz is not ready to take: the published question set must contain at least 10 questions.");
          if (quiz.questions.some((q) => !q.prompt || !Array.isArray(q.options) || q.options.length !== 4 || !Array.isArray(q.correctOptionIds) || !q.explanation || !q.hint)) throw new Error("This quiz contains an incomplete question. Please try again later.");
          if (quiz.quizId !== record.quizId || quiz.article?.articleId !== record.articleId || quiz.category?.id !== record.categoryId) throw new Error("Quiz mapping does not match the published registry.");
          state.quiz = quiz; state.index = 0; state.answers = [];
          const categoryLabel = button("[data-quiz-category-label]");
          if (categoryLabel) text(categoryLabel, quiz.category?.label || record.categoryId);
          selector.hidden = true; player.hidden = false; results.hidden = true;
          renderQuestion();
        };
        if (root.dataset.quizId) {
          selector.hidden = true;
          const record = data.quizzes.find((item) => item.quizId === root.dataset.quizId);
          await loadQuiz(record);
        } else {
          selector.hidden = false;
          data.categories.forEach((item) => {
            const option = document.createElement("option"); option.value = item.categoryId; option.textContent = item.label; category.append(option);
          });
          const renderArticles = () => {
            article.replaceChildren();
            const selected = data.categories.find((item) => item.categoryId === category.value);
            (selected?.articleIds || []).forEach((id) => {
              const quiz = data.quizzes.find((item) => item.articleId === id && item.status === "published");
              if (!quiz) return;
              const option = document.createElement("option"); option.value = quiz.quizId; option.textContent = quiz.articleTitle; option.dataset.url = quiz.articleUrl; article.append(option);
            });
            button("[data-quiz-start]").disabled = article.options.length === 0;
          };
          category.addEventListener("change", renderArticles); renderArticles();
          button("[data-quiz-start]").addEventListener("click", async () => {
            const record = data.quizzes.find((item) => item.quizId === article.value);
            try { await loadQuiz(record); } catch (error) { text(status, error.message); status.hidden = false; }
          });
        }
        function renderQuestion() {
          const q = state.quiz.questions[state.index];
          text(button("[data-quiz-progress]"), "Question " + (state.index + 1) + " of " + state.quiz.questions.length);
          text(button("[data-quiz-question]"), q.prompt);
          const fieldset = button("[data-quiz-options]");
          fieldset.querySelectorAll("label").forEach((el) => el.remove());
          q.options.forEach((opt) => {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = q.type === "multi-select" ? "checkbox" : "radio";
            input.name = "clp-answer";
            input.value = opt.optionId;
            const span = document.createElement("span");
            text(span, opt.text);
            label.append(input, span); fieldset.append(label);
          });
          button("[data-quiz-submit]").hidden = false;
          button("[data-quiz-next]").hidden = true;
          button("[data-quiz-explanation]").hidden = true;
          const hint = button("[data-quiz-hint]");
          if (hint) { text(hint, q.hint); hint.hidden = false; }
          const hintToggle = button("[data-quiz-hint-toggle]");
          if (hintToggle) hintToggle.open = false;
        }
        button("[data-quiz-submit]").addEventListener("click", () => {
          const q = state.quiz.questions[state.index];
          const selected = Array.from(root.querySelectorAll('input[name="clp-answer"]:checked')).map((el) => el.value);
          if (!selected.length) { text(button("[data-quiz-explanation]"), "Select an answer to continue."); button("[data-quiz-explanation]").hidden = false; return; }
          const correct = [...selected].sort().join("|") === [...q.correctOptionIds].sort().join("|");
          state.answers[state.index] = { correct, topicId: q.topicId, points: correct ? (q.points || 1) : 0, max: q.points || 1 };
          const explanation = button("[data-quiz-explanation]");
          text(explanation, (correct ? "Correct. " : "Not quite. ") + q.explanation);
          explanation.hidden = false;
          button("[data-quiz-submit]").hidden = true;
          button("[data-quiz-next]").hidden = false;
          button("[data-quiz-next]").textContent = state.index === state.quiz.questions.length - 1 ? "View my insight" : "Next question";
        });
        button("[data-quiz-next]").addEventListener("click", () => {
          if (state.index < state.quiz.questions.length - 1) { state.index += 1; renderQuestion(); }
          else renderResults();
        });
        function renderResults() {
          player.hidden = true; results.hidden = false;
          const total = state.answers.reduce((n, a) => n + (a?.points || 0), 0);
          const max = state.answers.reduce((n, a) => n + (a?.max || 0), 0);
          const percent = max ? Math.round(total / max * 100) : 0;
          text(button("[data-quiz-score]"), percent + "% — " + total + " of " + max + " points");
          const groups = {};
          state.answers.forEach((a) => { if (!a) return; groups[a.topicId] ||= { right: 0, total: 0 }; groups[a.topicId].total++; if (a.correct) groups[a.topicId].right++; });
          const breakdown = button("[data-quiz-breakdown]"); breakdown.replaceChildren();
          Object.entries(groups).forEach(([id, value]) => {
            const p = document.createElement("p");
            const label = state.quiz.topics.find((t) => t.topicId === id)?.label || id;
            text(p, label + ": " + Math.round(value.right / value.total * 100) + "% (" + value.right + "/" + value.total + ")");
            breakdown.append(p);
          });
          const list = button("[data-quiz-recommendations]"); list.replaceChildren();
          (state.quiz.recommendations || []).forEach((item) => {
            const li = document.createElement("li"); const a = document.createElement("a");
            a.href = item.url; text(a, item.label); li.append(a); list.append(li);
          });
          const benchmark = button("[data-quiz-benchmark]");
          benchmark.hidden = true;
          if (state.quiz.benchmarkSnapshot && state.quiz.benchmarkSnapshot.status === "approved" && state.quiz.benchmarkSnapshot.reviewDue >= new Date().toISOString().slice(0,10)) {
            const b = state.quiz.benchmarkSnapshot;
            text(benchmark, "Industry reference: " + b.measure.value + "% — " + b.source.publisher + ", " + b.source.title + ". Retrieved " + b.source.retrievedAt + ". " + (b.measure.comparability === "direct" ? "Comparable reference." : "Context only; not directly comparable.") + " Source: " + b.source.url);
            benchmark.hidden = false;
          }
        }
        button("[data-quiz-retry]").addEventListener("click", () => { state.index = 0; state.answers = []; results.hidden = true; selector.hidden = false; });
      } catch (error) {
        text(status, "Quiz unavailable: " + error.message);
        status.hidden = false;
      }
    });
  });
})();
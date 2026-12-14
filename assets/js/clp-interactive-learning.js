(() => {
  "use strict";
  const one = (root, selector) => root.querySelector(selector);
  const setText = (node, value) => { if (node) node.textContent = value == null ? "" : String(value); };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-video-toggle]").forEach((button) => {
      const video = button.closest(".clp-video-banner")?.querySelector("video");
      if (!video) { button.hidden = true; return; }
      const fallbackToPoster = () => {
        video.pause();
        video.hidden = true;
        video.removeAttribute("autoplay");
        button.hidden = true;
      };
      video.addEventListener("error", fallbackToPoster);
      video.addEventListener("abort", fallbackToPoster);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (reduceMotion.matches) { video.pause(); button.hidden = true; return; }
      if (video.autoplay) {
        const attempt = video.play();
        if (attempt && typeof attempt.catch === "function") attempt.catch(fallbackToPoster);
      }
      button.addEventListener("click", () => {
        if (video.paused) {
          const attempt = video.play();
          if (attempt && typeof attempt.catch === "function") attempt.catch(fallbackToPoster);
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

    document.querySelectorAll("[data-clp-quiz]").forEach((root) => initialiseQuiz(root));
  });

  async function initialiseQuiz(root) {
    const status = one(root, "[data-quiz-status]");
    const app = one(root, "[data-quiz-app]");
    const selector = one(root, "[data-quiz-selector]");
    const player = one(root, "[data-quiz-player]");
    const results = one(root, "[data-quiz-results]");
    const category = one(root, "[data-quiz-category]");
    const article = one(root, "[data-quiz-article]");
    const start = one(root, "[data-quiz-start]");
    const state = { data: null, quiz: null, record: null, index: 0, answers: [] };
    const el = (s) => one(root, s);

    try {
      const registryResponse = await fetch(root.dataset.quizSrc, { credentials: "same-origin", cache: "no-store" });
      if (!registryResponse.ok) throw new Error("Quiz registry could not be loaded.");
      const data = await registryResponse.json();
      if (data.schemaVersion !== "1.0" || !Array.isArray(data.categories) || !Array.isArray(data.quizzes)) {
        throw new Error("Quiz registry has an unsupported format.");
      }
      state.data = data;
      const requestedQuizId = root.dataset.quizId || "";
      app.hidden = false;
      status.hidden = true;
      selector.hidden = false;
      player.hidden = true;
      results.hidden = true;

      data.categories.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.categoryId;
        option.textContent = item.label;
        category.append(option);
      });

      const renderArticles = () => {
        article.replaceChildren();
        const selectedCategory = data.categories.find((item) => item.categoryId === category.value);
        const records = data.quizzes.filter((item) =>
          item.status === "published" &&
          item.categoryId === selectedCategory?.categoryId &&
          (selectedCategory?.articleIds || []).includes(item.articleId)
        );
        records.forEach((record) => {
          const option = document.createElement("option");
          option.value = record.quizId;
          option.textContent = record.articleTitle;
          article.append(option);
        });
        if (requestedQuizId && records.some((item) => item.quizId === requestedQuizId)) {
          article.value = requestedQuizId;
        }
        start.disabled = records.length === 0;
        start.setAttribute("aria-disabled", String(records.length === 0));
      };

      if (requestedQuizId) {
        const preferred = data.quizzes.find((item) => item.quizId === requestedQuizId && item.status === "published");
        if (!preferred) throw new Error("The requested quiz is not published in the registry.");
        category.value = preferred.categoryId;
      }
      category.addEventListener("change", () => {
        renderArticles();
        start.disabled = article.options.length === 0;
      });
      article.addEventListener("change", () => { start.disabled = !article.value; });
      renderArticles();

      start.addEventListener("click", async () => {
        const record = data.quizzes.find((item) => item.quizId === article.value);
        try { await loadQuiz(record); }
        catch (error) { showError(error); }
      });

      async function loadQuiz(record) {
        if (!record || record.status !== "published") throw new Error("Select a published learning article.");
        const registryUrl = new URL(root.dataset.quizSrc, window.location.href);
        const quizUrl = new URL(record.quizFile, registryUrl);
        const response = await fetch(quizUrl, { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) throw new Error("The selected quiz could not be loaded.");
        const quiz = await response.json();
        if (quiz.status !== "published" || !Array.isArray(quiz.questions) || quiz.questions.length !== 10) {
          throw new Error("This pilot must contain exactly 10 published questions.");
        }
        const validQuestions = quiz.questions.every((q) =>
          q.prompt &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          Array.isArray(q.correctOptionIds) &&
          q.correctOptionIds.length > 0 &&
          q.correctOptionIds.every((id) => q.options.some((option) => option.optionId === id)) &&
          q.explanation &&
          q.topicId
        );
        if (!validQuestions) throw new Error("One or more questions are incomplete. The quiz has not been started.");
        if (quiz.quizId !== record.quizId || quiz.article?.articleId !== record.articleId || quiz.category?.id !== record.categoryId) {
          throw new Error("Quiz-to-article mapping does not match the published registry.");
        }
        state.quiz = quiz;
        state.record = record;
        state.index = 0;
        state.answers = [];
        setText(el("[data-quiz-category-label]"), quiz.category?.label || record.categoryId);
        selector.hidden = true;
        results.hidden = true;
        player.hidden = false;
        renderQuestion();
        player.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      function renderQuestion() {
        const question = state.quiz.questions[state.index];
        setText(el("[data-quiz-progress]"), "Question " + (state.index + 1) + " of 10");
        setText(el("[data-quiz-question]"), question.prompt);
        const fieldset = el("[data-quiz-options]");
        fieldset.querySelectorAll("label").forEach((label) => label.remove());
        question.options.forEach((option) => {
          const label = document.createElement("label");
          const input = document.createElement("input");
          input.type = question.type === "multi-select" ? "checkbox" : "radio";
          input.name = "clp-answer";
          input.value = option.optionId;
          const span = document.createElement("span");
          setText(span, option.text);
          label.append(input, span);
          fieldset.append(label);
        });
        el("[data-quiz-submit]").hidden = false;
      }

      el("[data-quiz-submit]").addEventListener("click", () => {
        const question = state.quiz.questions[state.index];
        const selected = Array.from(root.querySelectorAll('input[name="clp-answer"]:checked')).map((input) => input.value);
        if (!selected.length) {
          setText(status, "Select an answer before submitting.");
          status.hidden = false;
          return;
        }
        status.hidden = true;
        const correct = [...selected].sort().join("|") === [...question.correctOptionIds].sort().join("|");
        state.answers[state.index] = {
          correct,
          topicId: question.topicId,
          points: correct ? (question.points || 1) : 0,
          max: question.points || 1
        };

        if (state.index < state.quiz.questions.length - 1) {
          state.index += 1;
          renderQuestion();
        } else {
          renderResults();
        }
      });

      function renderResults() {
        player.hidden = true;
        results.hidden = false;
        const total = state.answers.reduce((sum, answer) => sum + (answer?.points || 0), 0);
        const max = state.answers.reduce((sum, answer) => sum + (answer?.max || 0), 0);
        const percentage = max ? Math.round(total / max * 100) : 0;
        setText(el("[data-quiz-score]"), percentage + "% — " + total + " of " + max + " points");
        const correctCount = state.answers.filter((answer) => answer?.correct).length;
        const incorrectCount = state.answers.length - correctCount;
        const pie = el("[data-quiz-pie]");
        pie.style.setProperty("--correct-value", (state.answers.length ? correctCount / state.answers.length * 100 : 0) + "%");
        pie.setAttribute("aria-label", "Answer distribution: " + correctCount + " correct and " + incorrectCount + " incorrect out of " + state.answers.length + " questions");
        setText(el("[data-quiz-pie-total]"), state.answers.length + "/10");
        setText(el("[data-quiz-correct-count]"), correctCount);
        setText(el("[data-quiz-incorrect-count]"), incorrectCount);
        const answerTotal = state.answers.length || 1;
        setText(el("[data-quiz-correct-percent]"), Math.round(correctCount / answerTotal * 100) + "%");
        setText(el("[data-quiz-incorrect-percent]"), Math.round(incorrectCount / answerTotal * 100) + "%");
        const scoreVisual = el("[data-quiz-score-visual]");
        scoreVisual.style.setProperty("--score-value", percentage + "%");
        setText(el("[data-quiz-score-value]"), percentage + "%");
        scoreVisual.setAttribute("aria-label", "Overall score: " + percentage + " percent, " + total + " of " + max + " points");

        const groups = {};
        state.answers.forEach((answer) => {
          if (!answer) return;
          groups[answer.topicId] ||= { right: 0, total: 0 };
          groups[answer.topicId].total += 1;
          if (answer.correct) groups[answer.topicId].right += 1;
        });
        const breakdown = el("[data-quiz-breakdown]");
        breakdown.replaceChildren();
        state.quiz.topics.forEach((topicItem) => {
          const value = groups[topicItem.topicId] || { right: 0, total: 0 };
          const score = value.total ? Math.round(value.right / value.total * 100) : 0;
          const row = document.createElement("div");
          row.className = "clp-quiz__topic-result";
          row.setAttribute("role", "listitem");
          const label = document.createElement("div");
          label.className = "clp-quiz__topic-label";
          setText(label, topicItem.label);
          const track = document.createElement("div");
          track.className = "clp-quiz__topic-track";
          track.setAttribute("role", "meter");
          track.setAttribute("aria-label", topicItem.label + " accuracy");
          track.setAttribute("aria-valuemin", "0");
          track.setAttribute("aria-valuemax", "100");
          track.setAttribute("aria-valuenow", String(score));
          const fill = document.createElement("span");
          fill.className = "clp-quiz__topic-fill";
          fill.style.width = score + "%";
          track.append(fill);
          const valueText = document.createElement("strong");
          setText(valueText, value.total ? score + "% · " + value.right + "/" + value.total : "No questions");
          row.append(label, track, valueText);
          breakdown.append(row);
        });

        const recommendations = el("[data-quiz-recommendations]");
        recommendations.replaceChildren();
        const focusTopics = new Set(Object.entries(groups).filter(([, value]) => value.right < value.total).map(([id]) => id));
        const nextSteps = (state.quiz.recommendations || []).filter((item) => focusTopics.has(item.topicId));
        (nextSteps.length ? nextSteps : state.quiz.recommendations || []).forEach((item) => {
          const row = document.createElement("li");
          const link = document.createElement("a");
          link.href = item.url;
          setText(link, item.label);
          row.append(link);
          recommendations.append(row);
        });

        const benchmark = el("[data-quiz-benchmark]");
        benchmark.hidden = true;
        const snapshot = state.quiz.benchmarkSnapshot;
        if (snapshot && snapshot.status === "approved" && snapshot.reviewDue >= new Date().toISOString().slice(0, 10)) {
          setText(benchmark, "Industry reference: " + snapshot.measure.value + "% — " + snapshot.source.publisher + ", " + snapshot.source.title + ". Retrieved " + snapshot.source.retrievedAt + ". " + (snapshot.measure.comparability === "direct" ? "Comparable reference." : "Context only; not directly comparable.") + " Source: " + snapshot.source.url);
          benchmark.hidden = false;
        }
        results.hidden = false;
        results.setAttribute("tabindex", "-1");
        results.focus({ preventScroll: true });
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      el("[data-quiz-retry]").addEventListener("click", () => {
        state.quiz = null;
        state.record = null;
        state.index = 0;
        state.answers = [];
        results.hidden = true;
        player.hidden = true;
        selector.hidden = false;
        category.focus();
        if (requestedQuizId) article.value = requestedQuizId;
      });
    } catch (error) {
      showError(error);
    }

    function showError(error) {
      setText(status, "Quiz unavailable: " + (error?.message || "Please try again later."));
      status.hidden = false;
      app.hidden = true;
    }
  }
})();
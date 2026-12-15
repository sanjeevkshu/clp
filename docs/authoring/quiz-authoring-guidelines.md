# CLP quiz authoring guidelines

**Audience:** CLP editors, content contributors and implementation agents  
**Status:** Current pilot contract; update this guide with any quiz schema or runtime change.

## Source of truth and publication flow

- Author all quiz JSON in _data/quizzes/. This is the canonical, version-controlled source.
- Keep registry.json and each quiz definition (one file per stable quizId) together in that directory.
- Do not edit or add quiz JSON directly under assets/data/quiz/. That path is generated at build time for browser delivery.
- The build copies source records to generated assets/data/quiz/ and validates byte-for-byte parity. Public runtime URLs remain /assets/data/quiz/registry.json and sibling quiz JSON files.
- Pages use the shared include with a stable ID only:

      {% include quiz.html quiz_id="your-stable-quiz-id" %}

  The include owns the runtime registry URL. Do not pass a page-specific JSON path.

## Add a quiz

1. Agree the learner outcome, category, topic blueprint, question count, difficulty mix, source material and editorial owner.
2. Create _data/quizzes/<quiz-id>.json. Use a lowercase kebab-case stable ID and increment semantic content version when a published question set changes materially.
3. Add one matching entry to _data/quizzes/registry.json; use a simple sibling filename in quizFile.
4. For an article-linked quiz, set articleId and articleUrl in the registry and matching article.articleId / article.url in quiz JSON. The article remains canonical learning content.
5. For a standalone quiz, set both registry fields to null and set article: null in quiz JSON. No reference article is required; explain this clearly in the quiz page introduction.
6. Create a dedicated Markdown page under learn/conversations/, add it to the Conversations landing page, and use the shared quiz.html include with its quiz_id.
7. Run the validator and build/preview checks. Review the rendered quiz on mobile and desktop before editorial approval.

## Current pilot schema and runtime constraints

- schemaVersion is currently 1.0.
- The current pilot engine requires exactly **10 questions** per published quiz and exactly **4 options** per question.
- Each question needs a unique questionId, a declared topicId, a clear prompt, a non-empty explanation, positive points, and a supported type (single-select or multi-select).
- Each option needs a unique, stable optionId and non-empty text. Option IDs are the answer-key contract.
- correctOptionIds must contain option IDs that exist in that same question. Never store an answer as an array index, letter position, or “option 1”.
- Single-select questions must have exactly one correct option. Multi-select questions may have multiple correct option IDs.
- Every question's topic must exist in the quiz topics list. Keep topic IDs stable so learner insight grouping remains valid.
- Published pilot quizzes must set settings.shuffleOptions: true. The browser engine shuffles option objects using Fisher–Yates; the answer key remains correct because it is ID-based.
- Also vary the authored order of correct answers across positions A–D. Do not make the correct answer occupy the same position in every source question. The validator rejects an all-same-position pattern; editors should aim for a reasonably balanced distribution without forcing an artificial pattern.
- Keep shuffleQuestions intentional and explicit. Do not assume question order is shuffled merely because options are shuffled.

## Question quality and factual integrity

- Test understanding and application, not trivia about wording or the ability to guess the longest option.
- Use a precise stem with one defensible interpretation. Avoid double negatives, hidden assumptions, trick phrasing and unnecessary jargon.
- Make distractors plausible, mutually exclusive and parallel in grammar, specificity and approximate length. Avoid joke answers, overlapping choices, “all/none of the above”, and clues created by one unusually detailed option.
- Ensure the correct answer is demonstrably correct at the stated level and date. Record source URLs, publication/effective dates and an as-of date for time-sensitive facts in PR/editorial notes; do not rely on model-generated claims without source verification.
- Write explanations that teach why the answer is correct, not merely repeat it. For multi-select, explain the complete combination.
- Mix foundational and intermediate/advanced questions intentionally. Do not label difficulty solely by vocabulary complexity.
- Avoid answer leakage in page copy, headings, alt text, metadata and adjacent questions.
- Ensure recommendations point to valid CLP destinations and match their topic IDs.

## Review, versioning and privacy

- Editorial review must cover factual accuracy, source authority/freshness, ambiguity, distractor quality, answer key, explanation, taxonomy, accessibility and learner suitability.
- Recheck current-events questions before publication and on each scheduled content review. Retire or revise questions whose facts have changed.
- Preserve stable quiz/question/option IDs when only wording is refined; use a new ID when meaning or answer semantics materially change.
- Do not expose an answer key in quiz page markup or public-facing page copy. Runtime quiz JSON is client-delivered, so it is not a secure examination bank; treat quizzes as formative learning, not high-stakes assessment.
- Answers and scores remain in the browser under the current implementation. Do not add answer-level analytics, remote persistence or personal learner tracking without a separate privacy and owner-approved architecture decision.
- Benchmarks remain optional, provenance-backed and separately governed; a quiz must work without one.

## Validation checklist

- [ ] Registry IDs and quiz IDs are unique; every registry file exists and has matching quizId, category and publication status.
- [ ] Article mapping is consistent, or all article fields are explicitly null for a standalone quiz.
- [ ] Exactly 10 questions, four options each, unique question/option IDs and declared topic IDs.
- [ ] Correct answer IDs exist; single-select has exactly one; authored correct positions are varied.
- [ ] settings.shuffleOptions is true; option shuffling does not change answer correctness.
- [ ] Every question has a meaningful explanation, difficulty, positive points and source provenance recorded for editorial review.
- [ ] Runtime copies match _data/quizzes/ exactly under generated assets/data/quiz/.
- [ ] Quiz page uses only quiz_id, route is linked from Conversations, and preview paths work under nested base URL.
- [ ] Keyboard, screen-reader, mobile, desktop, dark/light theme and reduced-motion behavior are checked where relevant.

Run locally or in CI:

    python3 scripts/validate-quiz-data.py --source-dir _data/quizzes
    bash scripts/publish-quiz-data.sh "$PWD" "$PWD/_site"

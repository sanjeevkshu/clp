# Interactive Learning Capabilities — Agentic Feature Specification

**Status:** Pilot implementation in PR #35; preview and production approval pending  
**Audience:** Students and young aspirants first; working professionals and career shifters second  
**Brand promise:** Learn. Apply. Evolve.

## 1. Product intent

Add two reusable, configuration-driven capabilities to the existing Jekyll/GitHub content system:

1. **CLP Video Banner** — responsive, accessible video presentation using externally hosted media.
2. **CLP Quiz & Learner Insights** — category/article-linked assessment with individual analytical reporting and an optional, governed external industry benchmark.

These extend CLP's six established content streams: CLP Decodes, CLP Perspectives, CLP Master Class, CLP Applied, CLP Challenge Lab and CLP Conversations. Quiz experiences belong to CLP Conversations and are discovered through /learn/conversations/; each published quiz has its own article route underneath that path. They must use existing layouts, design tokens, content authoring, editorial approval, SEO/AEO/GEO practices and PR/preview/release lifecycle. Do not create an alternate CMS, duplicate article bodies, or require analytics/benchmark services to complete a quiz.

## 2. Shared architecture principles

- Headless/config-first: content and presentation configuration are data; rendering and interaction are reusable components.
- Jekyll-compatible: data authored under _data is compiled into the site. Browser code consumes generated JSON or embedded data, never assumes _data is publicly fetchable.
- Single source of editorial truth: Markdown articles remain canonical. Quiz records reference article IDs and URLs.
- Progressive enhancement: the experience remains understandable without JavaScript, autoplay, remote media or benchmark data.
- Privacy by design: individual answers and learning histories remain local by default. Never send personal answers to GA4 or public analytics.
- Portable: versioned JSON contracts, documented event contracts and model-agnostic agent instructions.
- Human governed: editorial approval, benchmark approval, media rights and production release require human review.
- No unsupported claims: never call a benchmark an industry average unless source, population and methodology justify it.

## 3. Capability A — CLP Video Banner

### User and author experience
Authors configure a banner through existing page front matter or a reusable content record. The component renders a responsive viewport-width video region with poster fallback, optional overlay copy and CTA. Native externally hosted media and iframe-provider modes are separate adapters, not interchangeable URL strings.

### Functional requirements
- Native MP4/WebM source list; optional HLS adapter only after selecting and testing a player.
- Optional desktop/mobile sources and posters.
- Responsive cover/contain, focal position and configurable height using safe viewport units with fallback.
- Muted inline autoplay only when browser policy permits; loop and controls configurable.
- Always provide a poster fallback; media failure must not leave a blank hero.
- Respect prefers-reduced-motion; disable autoplay for reduced motion and provide pause/stop control when motion is present.
- Captions/transcript support for meaningful spoken content. Decorative video must not carry essential information.
- Keyboard-operable controls, accessible names, focus states and sufficient overlay contrast.
- Do not lazy-load first/above-fold hero; defer below-fold media.
- Avoid large downloads until needed; use poster, metadata preload policy and mobile source selection.
- Overlay copy and CTA follow existing CLP content and button patterns.
- Provider embeds use an explicit allowlist. Never accept arbitrary embed HTML from Markdown/front matter.

### Proposed authoring JSON
    {
      "schemaVersion": "1.0",
      "component": "clp-video-banner",
      "id": "homepage-perspective",
      "enabled": true,
      "media": {
        "mode": "native",
        "sources": [
          {"src": "https://res.cloudinary.com/clp/video/upload/<version>/<public-id>.webm", "type": "video/webm"},
          {"src": "https://res.cloudinary.com/clp/video/upload/<version>/<public-id>.mp4", "type": "video/mp4"}
        ],
        "mobileSources": [],
        "poster": "/assets/images/hero-poster.webp",
        "mobilePoster": "/assets/images/hero-mobile-poster.webp",
        "captions": null,
        "transcriptUrl": null
      },
      "presentation": {
        "height": "100svh",
        "minHeight": "32rem",
        "fit": "cover",
        "position": "center",
        "overlay": "brand-gradient"
      },
      "playback": {
        "autoplay": true,
        "muted": true,
        "loop": true,
        "playsInline": true,
        "controls": false,
        "preload": "metadata"
      },
      "accessibility": {
        "pauseControl": true,
        "respectReducedMotion": true,
        "decorative": true
      },
      "content": {
        "eyebrow": "CLP PERSPECTIVE",
        "headline": "Learn beyond boundaries",
        "description": "Explore ideas shaping tomorrow.",
        "cta": {"label": "Explore learning", "url": "/learn/"}
      }
    }

Cloudinary is the selected media host for the MVP; the approved cloud name is `clp`. The URL pattern above is illustrative: replace `<version>` and `<public-id>` with the actual Cloudinary delivery path after an asset is uploaded. Do not commit a placeholder URL as a live source. The `https://res.cloudinary.com` origin is allowlisted for native media, and authoring is constrained to the `clp` cloud path. Direct MP4/WebM delivery is used; no Cloudinary Player or iframe is required for the MVP.

**Open infrastructure decision:** whether to introduce a CLP-owned edge/proxy route (for example, `clpvriksha.com/media/*`) in front of Cloudinary. This is parked and is not part of this PR's implementation. The current delivery model uses direct Cloudinary URLs.

### Security and operations
- Add only approved video hosts to CSP media-src; keep frame-src separate for approved iframe providers. Never use blanket https: allowances.
- Do not weaken existing CSP or inject raw provider HTML.
- Document cache/CDN behavior, file-size guidance, encoding, aspect ratio and media-rights provenance.
- Treat third-party embeds as privacy-relevant requests; use consent-aware or click-to-load behavior where required by existing policy.
- Technical telemetry must not include user identifiers.

## 4. Capability B — Quiz and Learner Insights

### Learner journey
1. Learner selects category/topic.
2. CLP resolves category to published canonical article(s) and quiz through a registry.
3. Learner reads instructions and completes quiz.
4. Engine scores answers and presents explanations.
5. Analytical fold shows personal result, topic strengths/gaps and actionable CLP reading recommendations.
6. Separate optional industry benchmark panel appears only when a credible, current and comparable snapshot exists.

The quiz must work without a benchmark. Missing, expired or untrusted benchmark data never blocks quiz completion or the personal report.

### A. Individual learner insight (always available)
- Total score, percentage, answered/correct/incorrect/unanswered counts.
- Topic/category and difficulty-level accuracy; question explanations.
- Attempt history only when learner opts to retain it locally; provide reset/delete controls.
- Recommendations mapped to canonical CLP article IDs, sections/anchors and learning formats.
- Explain that a short quiz is formative feedback, not a credential or validated psychometric assessment.

### B. External industry benchmark (optional, governed)
- Show source/publisher, report title and URL, publication/effective date, retrieval date, geography, cohort/population, sample size when available, methodology, metric definition, limitations and review due date.
- Label precisely (e.g. reference cohort result); do not imply it represents all industry professionals or learners.
- Compare only equivalent measures and populations. Do not compare a quiz percentage to a skills survey or hiring statistic without documented defensible mapping.
- Numeric learner-versus-reference delta is permitted only for direct comparability. Otherwise show benchmark as context only.
- Never invent missing fields. If provenance or comparability is insufficient, hide comparison and explain benchmark is unavailable.
- Store approved snapshot with quiz release; no external request per quiz attempt.

### Benchmark freshness strategy
Maintain a benchmark register alongside CLP planning/agentic documentation. Each record tracks benchmark ID, quiz/category scope, source owner, URL, publication date, retrieval date, cohort, geography, method, sample size, metric definition, evidence notes, confidence, approval, expiry/review date and replacement status.

Governance:
- Quarterly review of active records.
- Event-driven review when a source publishes a replacement report, skills framework or methodology change.
- Before each major quiz revision, confirm benchmark still matches question blueprint and audience.
- Expire snapshots at review date. Preserve history for audit, but do not present expired values as current.
- If source changes, create refresh task; human approval required before updating production.
- Prefer primary sources: government labour/skills agencies, standards bodies, reputable industry associations, peer-reviewed research and transparent large-sample reports.
- Record limitations and conflicts. Version each benchmark so past learner reports remain explainable.

## 5. JSON data contracts

Suggested paths, to be reconciled with current Jekyll conventions during implementation:

    _data/quiz/registry.json
    _data/quiz/categories.json
    _data/quiz/benchmarks/<benchmark-id>.json
    _data/quiz/<quiz-id>.json
    _includes/quiz-selector.html
    _includes/quiz-player.html
    _includes/quiz-results.html
    assets/js/clp-quiz.js
    assets/css/clp-quiz.css
    scripts/validate_quizzes.py
    tests/test_quiz_data.py

Registry example:

    {
      "schemaVersion": "1.0",
      "categories": [{
        "categoryId": "artificial-intelligence",
        "label": "Artificial Intelligence",
        "articleIds": ["ai-agents"],
        "quizIds": ["ai-agents-foundations"]
      }],
      "quizzes": [{
        "quizId": "ai-agents-foundations",
        "categoryId": "artificial-intelligence",
        "articleId": "ai-agents",
        "articleUrl": "/learn/ai-agents/",
        "quizFile": "/assets/data/quiz/ai-agents-foundations.json",
        "status": "published"
      }]
    }

Quiz definition example:

    {
      "schemaVersion": "1.0",
      "quizId": "ai-agents-foundations",
      "version": "1.0.0",
      "status": "draft",
      "title": "AI Agents: Foundations",
      "category": {"id": "artificial-intelligence", "label": "Artificial Intelligence"},
      "article": {
        "articleId": "ai-agents",
        "title": "AI Agents",
        "url": "/learn/ai-agents/",
        "contentVersion": "2026-12"
      },
      "settings": {
        "questionSelection": "all",
        "shuffleQuestions": true,
        "shuffleOptions": true,
        "showExplanations": "after-submit",
        "allowRetake": true,
        "passPercentage": 70,
        "retainAttempts": "local-opt-in"
      },
      "topics": [
        {"topicId": "agent-fundamentals", "label": "Agent fundamentals"},
        {"topicId": "tool-use", "label": "Tool use"},
        {"topicId": "human-oversight", "label": "Human oversight"}
      ],
      "questions": [{
        "questionId": "q001",
        "topicId": "agent-fundamentals",
        "difficulty": "foundational",
        "type": "single-select",
        "prompt": "Which statement best describes an AI agent?",
        "options": [
          {"optionId": "a", "text": "A system that can pursue a goal through steps and tools"},
          {"optionId": "b", "text": "A static document repository"}
        ],
        "correctOptionIds": ["a"],
        "explanation": "An agent can plan or act across steps toward a goal within defined boundaries.",
        "points": 1
      }],
      "recommendations": [{
        "topicId": "agent-fundamentals",
        "articleId": "ai-agents",
        "url": "/learn/ai-agents/#agent-fundamentals",
        "label": "Revisit agent fundamentals"
      }],
      "benchmark": {
        "benchmarkId": "ai-skills-reference-2026",
        "version": "2026.1",
        "displayMode": "context-and-comparison",
        "reviewDue": "2027-03-31"
      }
    }

Benchmark snapshot example (all values are illustrative placeholders, not real evidence):

    {
      "schemaVersion": "1.0",
      "benchmarkId": "ai-skills-reference-2026",
      "version": "2026.1",
      "status": "candidate",
      "source": {
        "publisher": "Replace with verified publisher",
        "title": "Replace with verified report title",
        "url": "https://example.org/report",
        "publishedAt": "2026-10-01",
        "retrievedAt": "2026-12-14"
      },
      "population": {
        "geography": "India",
        "description": "Define the respondent cohort",
        "sampleSize": null
      },
      "measure": {
        "name": "Documented comparable measure",
        "unit": "percent",
        "value": null,
        "methodology": "Explain source calculation",
        "comparability": "context-only"
      },
      "limitations": ["Replace with source-supported limitations."],
      "review": {
        "reviewDue": "2027-03-14",
        "approvedByRole": null,
        "approvalDate": null
      }
    }

Production validators must reject placeholder/example sources, missing provenance, invalid dates, unsupported comparability claims and unapproved status.

## 6. Content management and editorial workflow

- Article remains canonical in existing Markdown collection.
- Category, article ID, quiz ID and content version are controlled by registry.
- Quiz questions require editorial review for factual accuracy, unambiguous wording, audience suitability, correct answer, explanation quality and article alignment.
- Quiz cannot publish if referenced article is unpublished, missing or has a broken canonical URL.
- Version question set and article reference. Material article change flags quiz for review.
- Benchmark snapshots are separate versioned records and require provenance review.
- Draft content remains in feature PR; merge is publication.
- Reuse existing taxonomy; do not create parallel taxonomy solely for quizzes.
- Use shared FAQ accordion for Common Questions, established CTA buttons, content-managed image configuration, responsive design tokens and dark/light theme support.

## 7. Agentic implementation lifecycle

Every implementation agent must:
1. Read AGENTS.md, agentic handbook, project context, architecture, design language, content patterns, content-management, QA/release and relevant skills.
2. Inspect Jekyll config, layouts/includes, media collection, CSP, consent code, article IDs and workflows before coding.
3. Produce plan, file list, dependencies, threat/privacy analysis and acceptance mapping.
4. Preserve content strategy, CMS authoring, IA and editorial approval.
5. Implement on feature branch; never push directly to master.
6. Add schema/fixture tests, accessibility checks, browser behavior tests, broken-link validation and CSP checks.
7. Update specs, skills, content-management docs and roadmap/decision log in same PR when contracts change.
8. Provide PR, exact head SHA, preview URL, CI results, limitations and visual/behavioral verification evidence.
9. Obtain human approval before merge and production publication.

### Agent roles
- Product/editorial: audience, outcomes, taxonomy, article mapping, question quality and editorial readiness.
- Architecture: data contracts, Jekyll build-time publication, component boundaries and portability.
- Design/accessibility: responsive behavior, theme parity, keyboard use, reduced motion, contrast, captions and feedback.
- Security/privacy: CSP allowlists, URL safety, consent, minimization, local retention and benchmark provenance.
- QA: schema, links, scoring, edge cases, mobile/desktop and regression.
- Release: PR gates, preview, human approval, production deployment and rollback.

Agents may propose and prepare; only authorized human approval can publish content, approve benchmark claims or merge/release.

## 8. Non-functional requirements and acceptance gates

| Area | Acceptance |
|---|---|
| Performance | No large media download before needed; responsive sources/posters; non-blocking quiz JS; Core Web Vitals measured. |
| Accessibility | WCAG 2.2 AA target; keyboard completion; visible focus; semantic labels; screen-reader feedback; reduced motion; captions/transcripts where needed. |
| Responsive | Mobile, tablet and desktop; no horizontal overflow; usable controls at zoom. |
| Security | CSP least privilege; approved host allowlist; no arbitrary HTML; validate data/URLs; no answer leakage. |
| Reliability | Quiz works without benchmark; video falls back to poster; invalid records fail safely. |
| Content | Article mapping, category, question and explanation reviewed; canonical links and metadata valid. |
| SEO/AEO/GEO | Article remains indexable; no thin duplicate quiz pages; metadata only where accurate; canonical/internal links preserved. |
| Maintainability | Versioned JSON contracts, automated schema tests, authoring templates and reusable components. |
| Release | PR preview and checks pass; visual/behavioral QA documented; human approval; production verification. |

## 9. Delivery sequence

1. Approve JSON contracts, taxonomy mapping, benchmark policy and CMS flow.
2. Video banner MVP: native MP4/WebM from Cloudinary (`clp`), poster, responsive layout, reduced motion, CSP allowlist and authoring docs.
3. Quiz MVP: registry, category/article mapping, player, scoring, explanations, local learner insight and recommendations.
4. Benchmark capability: register, source validation, versioned snapshots, expiry/review indicators and human approval.
5. Accessibility, performance, SEO/AEO/GEO, privacy and end-to-end hardening.
6. Editorial pilot order: AI Agents; Data Literacy; 30-Day AI Learning Plan; Seven-Day AI Productivity Challenge; Learning Habit Kaise Banayein? The final two use applied checkpoints/self-assessment rather than only right/wrong scoring.
7. Gather feedback and scale through the same editorial lifecycle.

Do not make benchmark integration a prerequisite for the quiz MVP.

## 10. Open decisions

- Whether and when to add a CLP-owned edge/proxy in front of Cloudinary; parked for a later architecture decision.
- Whether iframe providers are needed in a future release; not required for the native-video MVP.
- Exact category taxonomy IDs to reuse from current content library.
- Confirm pilot content sequencing and editorial approval for each quiz.
- Benchmark source selection and whether a genuinely comparable measure exists.
- Whether aggregate quiz completion measurement is needed beyond existing consented analytics.


## CLP Conversations publication surface

- Stream landing: `/learn/conversations/`.
- First quiz article: `/learn/conversations/ai-agents-foundations/`, mapped to canonical source article `/learn/ai-agents/`.
- The landing page presents published quiz articles as cards. Each quiz article uses the shared quiz component in fixed-quiz mode through the registry's stable quiz ID.
- Both pages author the reusable video banner through page front matter. A supplied poster is mandatory; video sources are optional. Native muted autoplay is attempted only when an approved source exists and reduced motion is not requested. On media error or autoplay rejection, the video is hidden and the poster remains visible.
- Validate both route previews independently before approval.


### Standalone quiz and answer-order rules

- A quiz may be article-linked or standalone. Standalone quiz records use `article: null`; registry entries use `articleId: null` and `articleUrl: null`. The quiz article page still lives under `/learn/conversations/`.
- Set `settings.shuffleOptions: true` when option order should vary. The shared quiz engine uses a Fisher–Yates shuffle at the start of each attempt; correctness remains tied to stable `optionId` values, never display position.
- Vary the authored option order in the JSON as well. Do not author every correct answer as the first option. Validate that every `correctOptionIds` value matches exactly one option in its question.
- Keep the source provenance clear in the quiz page. When the quiz is based on a playbook or PDF rather than a reference article, name that source in the introduction and state that no separate reference article is required.

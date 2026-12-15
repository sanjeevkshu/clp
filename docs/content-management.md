# CLP content management

The site is managed in GitHub. Pages are written in Markdown with YAML front matter; shared presentation lives in the layout, includes and assets folders.

## Edit a page
1. Open a Markdown page in GitHub and select Edit.
2. Keep the front matter fields (title, description, permalink) intact.
3. Preview the Markdown, commit the change, and check the GitHub Actions deployment.

## Blog publishing and approval

Blog posts use Jekyll's standard _posts/YYYY-MM-DD-title.md format. The blog index only lists posts merged into the production branch, so a contributor's draft remains unpublished while it is in a pull request.

1. Copy docs/templates/blog-post-template.md into _posts/ and name it YYYY-MM-DD-short-title.md.
2. Replace every example field, verify sources and image rights, and preview the rendered article.
3. Submit a pull request to master; do not commit contributor drafts directly to master.
4. The editor reviews accuracy, attribution, tone, accessibility, image rights, links and SEO metadata. Request changes or reject the submission when needed.
5. Only merge after explicit editorial approval. Merging is the publication action.
6. If changes are requested, update the same pull request. Keep a record of the reviewer and decision in the PR conversation.

The public Blog link is in the footer only, not the primary navigation.

## Media publishing

Media entries are Jekyll collection documents stored under _media/. Copy docs/templates/media-item-template.md, replace the example metadata, and submit it in a pull request. The media gallery and detail template reference external YouTube/Google-hosted media; the CLP repository does not store or stream video files. Verify the original URL, publication permissions, thumbnail, duration, transcript/captions and descriptive metadata before approval.

For YouTube, set youtube_id to the video ID. For another approved hosted media item, use media_url instead. Do not publish a record with placeholder IDs or example URLs.

## Comments and moderation

Public comments are intentionally on hold. The article template does not display a comment feature while CLP evaluates a guest-friendly hosted option. GitHub Pages is static and cannot securely accept, store or moderate first-party comments on its own. Do not add GitHub Discussions as the default public commenting path because many readers will not have GitHub accounts. Any third-party comment integration requires an explicit owner decision, privacy/moderation review, and configuration before it is enabled.

## Before launch
- Replace the provisional vector wordmark with the approved original CLP logo file when available.
- Confirm url and baseurl in _config.yml match the repository and Pages settings.
- Make the repository public or verify your plan supports Pages for a private repository.
- Check keyboard navigation, mobile layout, links, contrast and page metadata.
- Configure real email/contact and newsletter handling before collecting subscriber data.
- The CLP Vriksha launch video supplied on 2026-10-19 is documented at /media/featured-video/; the permanent launch story is at /launch/. Verify video facts and preview rendering before production approval.
- Do not add a YouTube channel link until the canonical channel URL is supplied or verified.

## Design and authoring standards

Apply the CLP design and authoring principles (design-and-authoring-principles.md) to every new page and article. In particular, configure images in page content and use the established button component for prominent calls to action.

## FAQ and Common Questions

All question-and-answer sections must use the shared accordion, no matter which page they appear on. Put page-specific questions and answers in YAML front matter under faq_items, then render them with the reusable include:

    {% raw %}{% include faq-accordion.html id="unique-page-faq" title="Common questions" items=page.faq_items %}{% endraw %}

Use a unique id for each FAQ section. Optional kicker text can be passed when a section needs a short label. The include supplies consistent semantic markup and styling; do not duplicate FAQ HTML or add page-specific accordion CSS.

## Architecture and AI coworker continuity

- Keep architecture, security, UX, editorial and release decisions in the decision log.
- AI coworkers and coding agents must read the AI Coworker & Agentic Readiness Handbook before making changes.
- These documents are model-agnostic project memory. Update them when a decision, implementation contract, workflow, security posture or operating process changes. The decision log records approved constraints; the handbook describes how agents must work within them.

## Interactive learning content (pilot implementation in PR #35)

The CLP Video Banner and Quiz & Learner Insights pilot implementation and operating contract are specified in [Interactive Learning Capabilities](agentic/interactive-learning-capabilities.md). They extend, rather than replace, the existing content model.

- Articles remain canonical Markdown pages; quiz JSON references stable article IDs and canonical URLs.
- Quiz category selection must resolve only to published articles and approved quiz records.
- Quiz question sets, explanations, category mappings and benchmark snapshots require editorial review and versioning.
- Individual learner results are computed locally by default. Retention is opt-in and user-controllable.
- External benchmark context is optional, versioned and provenance-backed. Expired or unverified benchmarks are not shown as current.
- Native video media for the MVP is hosted in Cloudinary under cloud name `clp`. Use direct HTTPS delivery URLs in the form `https://res.cloudinary.com/clp/video/upload/<version>/<public-id>.mp4` (or `.webm` where supplied). Replace placeholders with the actual uploaded asset path; never publish example URLs. The origin and cloud path are allowlisted in site configuration. Keep the poster, captions/transcript, rights clearance and descriptive metadata with the content. Do not accept arbitrary embed HTML.
- All Common Questions continue to use the shared accordion. CTAs, theme behavior, responsive design, metadata and accessibility follow established CLP patterns.
- A CLP-owned edge/proxy route in front of Cloudinary is an open infrastructure decision, explicitly parked; current MVP uses direct Cloudinary URLs. Draft articles, quiz records and media configuration remain unpublished until the normal PR review and merge process.


## CLP Conversations and quiz authoring

- The Conversations stream landing page is authored in `conversations.md` with permalink `/learn/conversations/`. Add new quiz cards there and link each card to its dedicated quiz article.
- Quiz article pages live under `learn/conversations/` and use a stable permalink such as `/learn/conversations/ai-agents-foundations/`. Keep the canonical learning article as the source of truth; the quiz article introduces the knowledge check and links back to the canonical article.
- Add each quiz to the canonical `_data/quizzes/registry.json` and store its versioned question record under `_data/quizzes/`. A fixed quiz article passes only `quiz_id` to the shared quiz include; do not create a separate quiz player. The build publishes validated browser-facing copies under `assets/data/quiz/`.
- Both pages author the reusable video banner through YAML front matter under `video_banner`. Supply a local poster path first. When a Cloudinary video is ready, add `media.mode: native` and `media.sources` with approved HTTPS URLs under `https://res.cloudinary.com/clp/video/upload/`, plus MIME types. Use muted autoplay, inline playback, and reduced-motion respect for background video. If no playable source is supplied or playback fails, the poster remains the visual fallback. Never publish placeholder video URLs.
- Store poster artwork in `assets/images/`, include meaningful alt text, and verify rights and responsive crops before approval.

## Quiz authoring guide

The canonical quiz source is _data/quizzes/. Add or update the registry and the quiz's JSON definition there; do not edit generated browser files under assets/data/quiz/. The build publishes validated copies to that runtime path so existing quiz URLs remain stable. Quiz pages use the shared include with only a stable quiz_id; the include owns the registry URL. Article mapping is optional, and standalone quizzes use explicit null article fields. Follow the [CLP quiz authoring guidelines](authoring/quiz-authoring-guidelines.md) for the complete authoring, answer-key, shuffling, quality, provenance and validation contract.

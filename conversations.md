---
title: "CLP Conversations"
description: "Explore ideas through guided questions, practical knowledge checks and conversations that turn learning into action."
permalink: /learn/conversations/
video_banner:
  enabled: true
  media:
    mode: native
    poster: /assets/images/clp-conversations-banner.svg
    posterAlt: A young learner and mentor exchanging ideas in a welcoming learning space
    sources: []
  playback:
    autoplay: true
    muted: true
    loop: true
    playsInline: true
    controls: false
    preload: metadata
  presentation:
    overlay: conversations
  accessibility:
    label: CLP Conversations introduction
    decorative: true
    respectReducedMotion: true
    pauseControl: true
faq_items:
  - question: "What is CLP Conversations?"
    answer: >-
      CLP Conversations is a learning stream that invites you to explore an idea, test your understanding and reflect on how it applies in real life.
  - question: "Do I need to read the article before taking a quiz?"
    answer: >-
      We recommend reading the linked article first. Each knowledge check is designed to reinforce the concepts and point you toward useful next steps.
  - question: "Are quiz results certificates or formal assessments?"
    answer: >-
      No. The pilot provides formative feedback for learning. It is not a credential, psychometric assessment or formal qualification.
---
{% include video-banner.html config=page.video_banner %}
<section class="section" id="conversation-quizzes" aria-labelledby="conversation-quizzes-title">
  <div class="section-heading"><div><h1 id="conversation-quizzes-title">CLP Conversations</h1><p class="eyebrow">START A CONVERSATION</p><h2>Explore. Reflect. Learn.</h2><p class="section-subtitle">Each card connects a CLP learning article with a short, formative knowledge check.</p></div></div>
  <div class="conversation-card-grid">
    <article class="conversation-card">
      <a class="conversation-card__image" href="{{ '/learn/conversations/ai-agents-foundations/' | relative_url }}" aria-label="Open AI Agents foundations knowledge check"><img src="{{ '/assets/images/clp-ai-agents-quiz-banner.svg' | relative_url }}" alt="A learner exploring an AI workflow with a human review checkpoint" loading="lazy"></a>
      <div class="conversation-card__body"><p class="card-kicker">ARTIFICIAL INTELLIGENCE · FIRST PILOT</p><h3>AI Agents: Chatbot Se Aage Kya?</h3><p>Explore the difference between chatbots and agent-style workflows, understand tool use, and keep human oversight in view.</p><p class="conversation-card__meta">3 questions · Foundational knowledge check</p><a class="btn btn-primary" href="{{ '/learn/conversations/ai-agents-foundations/' | relative_url }}">Start the conversation</a><a class="conversation-card__text-link" href="{{ '/learn/ai-agents/' | relative_url }}">Read the learning article first</a></div>
    </article>
  </div>
</section>
{% include faq-accordion.html id="clp-conversations-faq" title="CLP Conversations: common questions" kicker="LEARN THROUGH QUESTIONS" items=page.faq_items %}

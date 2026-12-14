---
layout: default
title: Interactive Learning Preview
description: Private PR preview of CLP's responsive video banner and quiz learning experience.
permalink: /interactive-learning-preview/
noindex: true
sitemap: false
---
<section class="section">
  <div class="prose">
    <p class="card-kicker">CLP FEATURE PREVIEW</p>
    <h1>Interactive learning experience</h1>
    <p>This preview validates the new reusable video banner and quiz components. The sample quiz is mapped to the existing CLP AI Agents article. It is demonstration content, not a new editorial article.</p>
  </div>
</section>
{% include video-banner.html config=page.video_banner %}
{% include quiz.html data="/assets/data/quiz/registry.json" title="AI Agents: Foundations" description="A short sample assessment linked to the existing CLP AI Agents article." %}

# Design Lab brief (shared by every example)

## Who we are (facts only, from the live site)
- Company: 넥스엔브릿지 주식회사 / "Nex & Bridge" (wordmark today: "Nex <span>&amp;</span> Bridge", DM Sans 700, navy, ampersand weight 300 in #0077C8).
- Positioning line: "Business-led. Knowledge-powered."
- KO hero: "기업의 업무 기준으로 데이터를 분석하는 AI를 구축합니다". We define meaning of terms/metrics/rules with the business, connect them with ontology + knowledge graph, so AI finds the right criteria, analyses company data and proposes alternatives.
- Services: AI 전략·아키텍처 / Enterprise Knowledge Engineering / 데이터 플랫폼·엔지니어링 (Snowflake Services: AI-Ready Data Foundation, SAP to Snowflake Migration, Data Engineering & Integration, FinOps & Managed Services) / Agentic Analytics & Applications / AgentOps & Managed Operations.
- Applications: Market-to-Opportunity, Connected Planning (SCM), Enterprise Intelligence (Profitability & Portfolio Analytics).
- Architecture: Agent-based Business Apps → Coordinator → specialized Agents (Opportunity / Supply Planning / Profitability) → Shared Enterprise Knowledge Foundation (Ontology, Knowledge Graph, Semantic View, Policies, Metrics, Business Rules) → AI-ready Data Model. Decision/Control Loop: 관찰 → 판단 → 실행 → 검증 → 지식 개선.
- Supply-planning illustrative case (labelled 가상 사례 = hypothetical): same line, regular 8 hours. New product A needs 80 units at launch, customer B waits for 120. Base: A 4h · changeover 1h · B 3h → A ships 60, B ships 80, weekly comparative profit 568만 원, A short 20. Move 2h from B to A: A 6h · changeover 1h · B 1h → A 80, B 40, 576만 원 (+8만 원). Penalty 2만 원/unit for A shortfall and B delay.
- Read more in /home/user/NexnBridge/ko/*.html and /home/user/NexnBridge/ko/services/*.html if needed. NEVER invent metrics, client logos, testimonials, case counts or awards. Anything hypothetical must be labelled as such ("가상 사례" / "예시").

## Brand tokens (from assets/css/site.css)
--navy #00338D, --navy2 #001F5B, --navy3 #0A2463, --navylight #E8EDF5, --accent2 #0077C8, --accent3 #00A3E0, --gold #C69214, --red #C8102E, --green #0B8A5A
--bg #fff, --bg2 #F4F6FA, --bg3 #E8EDF5, --text #1E293B, --text2 #475569, --text3 #7C8DB5
Fonts: Pretendard (KO body), DM Sans (EN), JetBrains Mono (data). Google Fonts + jsDelivr Pretendard CDN links as used by ko/index.html.

## Output rules
- Each example is ONE self-contained HTML file in /home/user/NexnBridge/_design-lab/<category>/ (inline CSS/JS; CDN fonts and GSAP from https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/... allowed). No build step.
- Korean UI copy (the site's primary language), short and plain. Every page top: small note "Design Lab 예시 · 실제 사이트 미반영" and a back link to ../index.html.
- Each file starts with an HTML comment: which skill(s) it applies, and the 3–5 concrete rules from that skill you followed.
- Accessibility floor: :focus-visible on all interactive elements, prefers-reduced-motion fallback for every animation, content visible without JS, 4.5:1 text contrast, no transition: all, animate only transform/opacity (and SVG stroke-dashoffset).
- Must look good at 1440x900 and 390x844. Verify by screenshotting with Playwright (require('playwright'), chromium.launch()) and LOOK at the screenshots, fix problems, then finish.
- Also save one 1440-wide screenshot per example as <same-name>.png next to the html (deviceScaleFactor 1, full first viewport is enough).

*A travel assistant that lives where travellers already are: WhatsApp.*

Product Management · AI & Agents · 2026

My role: Product Manager, Project Lead & Builder

Team: Solo, with Claude as a guide

TripMate AI is a free WhatsApp travel assistant that helps frequent travellers find flights, check destination weather, get packing recommendations and manage their trips, all through one conversation.

I defined ten feature groups across two stages, prioritised the foundational MVP and built the first release using n8n, OpenAI, Supabase and flight and weather APIs.

**100+ \| Users**

**10 \| Feature groups scoped**

**7 \| Features shipped in Stage 1**

**20/day \| Per-user message limit**

# What changed

Planning a trip often means moving between different platforms to search for flights, check the weather, prepare for a destination and organise travel details.

I wanted to bring these activities into one familiar experience.

I chose WhatsApp as the primary channel because travellers already use it. There would be no new application to download, no complicated onboarding and no separate platform to learn.

That became the starting point for TripMate AI: a conversational travel assistant that helps users manage different parts of their travel planning in one place.

# From idea to product

I owned the product from initial scope through to building the MVP.

I translated the idea into requirements, user stories, acceptance criteria and a product backlog. I organised the work into epics and kept the approved scope from expanding without a clear decision.

I also made an important product decision early: rather than attempting to build every possible travel feature at once, I divided the product into two stages.

This allowed me to focus on getting the foundational experience working before introducing more advanced capabilities.

# Building the experience

A traveller starts a conversation with TripMate and receives prompts to find a flight, check destination weather or plan what to pack.

The assistant asks one question at a time, gathers the necessary information and responds conversationally. It can also manage multiple trips and remember saved travel preferences.

I wanted the experience to feel like speaking to a helpful travel companion rather than navigating a traditional chatbot menu.

# Behind the experience

I used n8n to build the AI agent and orchestrate the different services powering TripMate.

The workflow connects the WhatsApp trigger, a daily usage-limit check and an AI agent equipped with memory and tools.

Supabase provides persistent storage for users, trips and preferences, while Postgres supports chat memory.

For travel information, I integrated flight search, geocoding and weather services.

I also introduced spending caps on the AI and flight APIs and a limit of 20 messages per user per day to manage costs and prevent abuse.

# Scope and prioritisation

I approved ten feature groups and divided them into two stages.

## Stage 1 — Foundational MVP (shipped)

- WhatsApp conversational assistant

- Conversation starter prompts

- Flight search and recommendations

- Multiple trip management

- Saved travel preferences

- Destination weather

- Packing recommendations

## Stage 2 — Extended MVP (next)

- Automated flight monitoring

- Flight cancellation and change assistance

- Proactive travel reminders

# Decisions that shaped the product

**WhatsApp over a standalone application.** I chose WhatsApp Business Platform because it reduced the learning curve and made the product accessible through a familiar channel.

**n8n for agent orchestration.** I used n8n to connect the AI model, memory, WhatsApp and external tools into one workflow.

**Supabase for persistent data.** User information, trips and preferences needed a persistent database rather than relying on workflow storage.

**Cost controls from the beginning.** I introduced API spending caps and daily message limits to keep the free product sustainable.

**A staged release.** I prioritised the foundational travel experience and moved more complex automation into Stage 2.

# The product in action

The WhatsApp experience allows travellers to start a request, provide travel details and receive relevant responses in the same conversation.

The workflow behind it handles incoming messages, usage limits, AI reasoning, memory and external travel tools.

> *\[ WhatsApp conversation screenshot \]*
>
> *\[ n8n workflow screenshot \]*

# The outcome

TripMate AI is live with over 100 users.

The full Stage 1 flow works end to end, supported by a daily message limit, API spending caps and a published privacy notice.

What started as an idea for simplifying travel planning became a working AI-powered product, with a defined roadmap and a foundation for further development.

# Skills demonstrated

Product strategy · Product discovery and scoping · Requirements and PRD writing · User stories and acceptance criteria · Prioritisation · AI agent development · n8n workflow automation · API integrations · Supabase

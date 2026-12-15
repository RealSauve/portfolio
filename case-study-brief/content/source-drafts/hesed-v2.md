---
title: "HESED Edusuite v2"
tagline: "Rebuilding a school management platform so schools stop needing support."
tags: ["EdTech", "SaaS", "Web App"]
category: "B2B SaaS · EdTech"
year: "2025–26"
role: "UI/UX Designer, Product Manager"
summary: >
  HESED Edusuite v2 is a rebuilt school management platform covering results, attendance, fees,
  communication, lesson notes, timetable and CBT. I led UI/UX design and product delivery, including
  the roadmap, prioritisation, timelines, engineer coordination, feature testing and documentation.
  It launched publicly on 2 December 2026.
outcome: "Daily support tickets from the 4 pilot schools fell from 90% to 20% (June to November 2026)."
promptLine: "Why do schools keep raising support tickets?"
cover: "cover.png"
coverFrame: "browser"
highlights:
  - icon: "messages-square"
    title: "Research from the ticket queue."
    text: "Client conversations, support-ticket reviews, stakeholder interviews and a survey surfaced the five complaints behind v1's churn."
  - icon: "list-checks"
    title: "Ship the core, defer AI."
    text: "I prioritised the features schools requested most and deferred AI so the most urgent fixes could ship first."
  - icon: "flask-conical"
    title: "Alpha and beta testing."
    text: "7 internal testers and 4 pilot schools informed a more customisable timetable, faster loads and an eye toggle for sensitive figures."
  - icon: "trending-down"
    title: "Tickets from 90% to 20%."
    text: "All 40 class teachers across the 4 pilot schools use the platform weekly, and onboarding took 3 days."
metrics:
  - value: "90% → 20%"
    label: "Daily support tickets (pilot schools)"
  - value: "1,039"
    label: "Students across 4 pilot schools"
  - value: "40 / 40"
    label: "Class teachers active weekly"
  - value: "3 days"
    label: "Onboarding per school"
links:
  live: "http://hesededusuite.com/"
order: 1
draft: true
---

# HESED Edusuite v2

I led the redesign and product delivery of HESED Edusuite v2, rebuilding the school management platform around the operational problems that repeatedly frustrated schools using v1. The work focused on making core school processes easier to manage independently—from results and attendance to fees, communication, lesson notes and timetables.

The project began with a question: **Why do schools keep raising support tickets?**

## At a glance

| Pilot measure | Result |
| Daily support tickets | 90% → 20% (June–November 2026) |
| Students across the 4 pilot schools | 1,039 |
| Class teachers active weekly | 40 / 40 |
| Onboarding per school | 3 days |

## The problem: a platform that created more work

HESED v1 was built on old HTML stacks, was not API-based, had a complex backend and an unconventional interface, and had no analytics. It generated more than 500 support tickets, and at least 20 schools dropped off over its first four years. Because HESED sells to schools, each drop-off represented a lost school customer—not simply an individual user.

The five most common complaints were:

- Results were computed wrongly.
- Results collated by teachers were not visible to students.
- Admins could not add users.
- Admins could not edit user profiles.
- Admins could not change a student's class or allocate subjects.

The trial funnel at the start of a recent term reflected the same problem: 50 schools signed up for a free trial, about 20 were onboarded, and only 10 used the platform and returned.

## My role: design and product delivery

I worked as the UI/UX designer and product manager for v2, alongside the engineers and technical lead. My responsibilities included setting the roadmap and priorities, managing timelines, coordinating engineers, testing features and writing documentation. The technical lead owned security decisions as part of the software development lifecycle.

Planning began in November 2025. Design took three weeks and was completed in the second week of December 2025. Development ran beyond its initial deadline because of unforeseen circumstances on the developer's side. The platform went live in June 2026 as a soft launch for existing users, followed by its public launch on 2 December 2026.

## Discovery: listening before rebuilding

Research took place in two stages, before and during testing.

**Primary research** included conversations with existing clients, a review of support tickets, stakeholder interviews and a client survey.

**Secondary research** included competitor analysis, market research and trends. The competitor analysis also informed a redesign of the value proposition.

Testing followed the research and design phases:

- **Alpha (April–May 2026):** 7 internal testers took part, mostly raising UI/UX inconsistency tickets.
- **Beta (June 2026):** 4 schools tested the platform during the soft launch. Their feedback led to a more customisable timetable, YouTube links in lesson notes, a better analytics count, an eye toggle to hide sensitive figures such as finance, and faster load times.

## The product decision: ship the core first, defer AI

In November 2025, I decided to prioritise the features existing users relied on most and leave AI out of the first build, even though demand for AI was already visible.

Schools needed an easier, self-service way to manage their operations, while ticket volume had risen over the five months before v2 planning began. I ranked features by user preference—what schools requested most often through tickets, calls and feedback—so the most urgent needs could be delivered in the shortest time possible.

The alternative was to add AI to the initial build and early releases. Time constraints made that unrealistic, so I chose to focus the first release on fixing the problems that were driving support requests and user frustration. I did not anticipate how much demand for AI would continue to grow after those core problems were addressed.

Between June and November 2026, daily tickets from the pilot schools fell from 90% to 20%. The team's focus has since shifted towards improving the user experience rather than fixing recurring faults.

> The first priority was not adding more features. It was making the essential ones work reliably, without schools needing to ask for help.

## What shipped: fixing the five recurring complaints

The launch focused on result management, attendance, fee management and the communication tool, alongside lesson notes and timetable. Each of the five leading v1 complaints received a corresponding fix.

| What was wrong in v1 | What changed in v2 |
|---|---|
| Results were computed wrongly. | Backend fixes for scores, averages and percentages, with admin checkboxes to toggle result specifications. |
| Teacher-collated results were not visible to students. | Results become visible to students once an admin grants permission. |
| Admins could not add users. | Side navigation and bulk upload, supported by a template and guide. None of the 4 beta users asked for help after initial training. |
| Admins could not edit user profiles. | The same bulk-upload and editing flow supports profile updates. |
| Admins could not change a student's class or allocate subjects. | Class and subject allocation are built in; there have been zero complaints about this issue since. |

Other improvements included tutorial videos on almost every page, a result broadsheet, bulk results download and an analytics dashboard. On the technical side, v1 data was migrated manually on the developer's advice because the old platform was not structured for automatic migration. V2 also introduced a more structured migration framework and a stricter backend security framework.

![The HESED v2 admin dashboard: attendance, academics, revenue and engagement at a glance](images/01-dashboard.png)

## The outcome: less support dependency, more consistent use

The pilot results below come from the same four beta schools. Together, they represent 1,039 students and 92 teachers. Public-launch results are still coming in.

| Measure | Pilot result |
|---|---|
| Daily support tickets | Down from 90% to 20% between June and November 2026; some weeks recorded only 2 tickets. |
| Support contacts | About 10 in October 2026, and about 7 in some months since June. All were minor fixes reported through WhatsApp. |
| Weekly active class teachers | All 40 class teachers across the 4 schools; attendance was completed Monday to Friday. |
| Feature adoption | All 4 schools use results, attendance, fee management, communication, lesson notes and timetable. CBT has not yet been adopted. |
| Setup and onboarding | All 4 schools were fully set up, with onboarding completed in 3 days per school. |
| V1 trial comparison | 50 sign-ups, about 20 onboarded, and 10 that used the platform and returned. |

HESED Edusuite v2 launched publicly on **2 December 2026**. The marketing campaign is live, with multiple sign-ups and demos so far. The next targets are 200 schools onboarded in the first quarter, retention 80% higher than v1, and churn reduced to 0%.

## Skills demonstrated

Product strategy and prioritisation · UX research · UI/UX design · SaaS product management · Roadmap and delivery planning · Cross-functional engineering coordination · Alpha and beta testing · Feature documentation · EdTech

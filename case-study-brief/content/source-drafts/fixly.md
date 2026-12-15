# **Fixly**

### **A simpler way for small businesses to manage customer complaints.**

**Product Management · B2B SaaS · 2026**

**Role:** Product Manager, Designer & Builder  
**Team:** Solo

Fixly is a minimalist customer complaint tracker designed for small and medium-sized businesses. Inspired by the stress and complexity I experienced while handling ticketing workflows at HESED, I wanted to explore a simpler way for small support teams to organise, track and manage customer complaints.

I approached the project from discovery and product requirements through to design and development, narrowing the experience to the essential workflows a small team needs. I then built a front-end demo using React and OpenCode.

## **What changed**

My motivation for building Fixly came from experience.

While working at HESED, I experienced the stress that can come with handling customer tickets and keeping track of complaints. That experience made me think about how much easier the process could be if the experience were more straightforward.

I began exploring the idea of a complaint management tool designed around the needs of smaller businesses and lean support teams.

Rather than building another platform packed with features, I wanted to focus on making the essential work easier to manage.

## **From idea to product**

I took ownership of the product from discovery through execution, working as the product manager, designer and builder.

I started by developing a discovery document and Product Requirements Document (PRD) to establish the problem, define the intended users and identify the product's core requirements.

I then created a six-phase execution plan:

1.  Discover

2.  Set up

3.  Build in seven smaller slices

4.  Check and polish

5.  Test and ship

6.  Write up

Breaking the work into smaller stages helped me approach the build in a more structured way while keeping the scope manageable.

## **Building the experience**

The experience was designed around a simple dashboard that gives support teams a quick overview of their complaints.

The dashboard includes four summary cards:

- **Total tickets:** An overview of all recorded complaints.

- **Unassigned:** Tickets that have not yet been assigned.

- **High-priority active:** Active complaints requiring attention.

- **Waiting on customer:** Tickets awaiting a response from the customer.

Below the summary cards, a chart displays tickets created against tickets resolved over the last 30 days.

The interface also includes search, a New Ticket action and side navigation to make the main areas of the application accessible.

*The dashboard currently displays sample data.*

## **Behind the experience**

I chose React and OpenCode to build the application, using free models to keep development within a zero-cost approach.

Instead of creating a Figma design first, I wrote a design brief and used it to guide the development process. This was a deliberate trade-off: I prioritised moving quickly from requirements into a working interface, although it meant less design iteration before implementation.

The first version also taught me an important lesson. The interface looked too much like an AI-generated prototype, so I refined the direction and asked for a more considered application structure, including a proper side navigation and top bar.

The application uses browser local storage rather than a backend. This was appropriate for the scope of the demo, but it also means the current version is not a production-ready ticketing system.

## **Scope and prioritisation**

I deliberately kept the first version focused on the essentials.

| **Product area**  | **Decision**                     |
|-------------------|----------------------------------|
| Ticket statuses   | Four statuses                    |
| Priorities        | Three priority levels            |
| Dashboard         | Four summary cards               |
| Notes and history | One combined timeline per ticket |
| Data storage      | Browser local storage            |
| Visual direction  | Clean, light SaaS interface      |

A second round of requirements also explored additional capabilities, including:

- A more complete application shell with side navigation and a top bar.

- A field for recording the source of each ticket.

- The ability for agents to update tickets and respond to review-site requests from the dashboard.

- A sign-up flow.

These requirements helped clarify how the product could develop beyond its initial scope.

## **Decisions that shaped the product**

**1. Simplifying the experience**

I prioritised the core complaint-tracking workflow instead of expanding the product with too many features. Four statuses, three priorities and a focused dashboard helped keep the experience manageable.

**2. Designing for smaller businesses**

Fixly was intended for small-scale businesses and lean support teams. The product direction was to reduce operational complexity and make everyday complaint management easier.

**3. Choosing a focused competitive position**

I considered Freshworks, Zoho and Zendesk within the broader customer-support software landscape. Fixly's intended point of difference is its focus on simplicity: a more straightforward complaint-tracking experience built around the essential needs of smaller businesses, rather than trying to cover every possible support operation.

**4. Moving quickly with a written design brief**

I used a written design brief instead of starting with Figma. This helped me move directly into development, although I recognised the importance of refining the visual experience after seeing the first build.

**5. Keeping development within budget**

I used free models in OpenCode, selecting DeepSeek V4.1 Flash Free to keep the build at no cost.

## **The product in action**

The Fixly dashboard brings the core complaint-tracking information into one place. Support teams can see the ticket overview, identify unassigned complaints and monitor tickets that are still waiting on customers.

\[Insert Fixly dashboard screenshot\]

**Explore the demo:** [<u>https://fixly-lime-gamma.vercel.app</u>](https://fixly-lime-gamma.vercel.app)

## **The outcome**

Fixly was completed on 26 November 2026 and is available as a front-end demo with sample data.

Although it does not yet have a backend, real users or usage metrics, the project gave me the opportunity to take a product from problem discovery and requirements definition through prioritisation, interface design and AI-assisted development.

More importantly, it allowed me to turn a challenge I had experienced in a real work environment into a product concept with a clear target audience and a focused value proposition.

## **Skills demonstrated**

- Product discovery and problem definition

- User and business problem framing

- Product requirements and PRD writing

- Scope definition and prioritisation

- Product execution planning

- UX and interface design

- AI-assisted product development

- React and OpenCode

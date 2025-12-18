# Operational Accountability Deck

Operational Accountability Deck is a multi-agent productivity enforcement system designed to convert intent into enforced behavior. The experience is structured around three autonomous agents with strict separation of responsibilities:

- **Planner** captures goals, available time, and financial priorities. It produces measurable goals, temporal routines, budget allocations, and risk assumptions, but cannot enforce or modify live data.
- **Auditor** consumes the Planner draft and real execution evidence. It scores compliance, detects variance, and produces diagnostic recommendations.
- **Enforcer** acts only on Auditor findings to issue binding directives and maintain an enforcement ledger.

The system focuses on accountability and measurable execution. It is not a habit tracker or motivational app.

## Tech Stack

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS for styling
- UUID for stable identifiers

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to interact with the agents.

## Core Workflow

1. **Planner Agent**
   - Input strategic goals, weekly availability blocks, and financial constraints.
   - Generate a draft containing measurable goals, daily/weekly routines, and a goal-aligned budget.
   - Draft data is immutable until audited.

2. **Execution Logging**
   - Record actual routine outcomes and expense transactions against the Planner draft.
   - Execution logs feed the Auditor; entries are appended-only.

3. **Auditor Agent**
   - Runs audits using Planner intent and execution evidence.
   - Produces compliance scores, variance analysis, risk flags, and prescriptive adjustments.

4. **Enforcer Agent**
   - Issues directives in response to Auditor flags.
   - Maintains an enforcement ledger documenting compliance outcomes and escalations.

## Scripts

- `npm run dev` – Start the development server.
- `npm run build` – Produce a production build.
- `npm run start` – Run the production server.
- `npm run lint` – Lint and type-check the project.

## Deployment

The project is optimized for Vercel deployment. After verifying a local production build with `npm run build`, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-b2faedd9
```

Once deployed, verify availability:

```bash
curl https://agentic-b2faedd9.vercel.app
```

## License

MIT – feel free to modify and adapt for your accountability workflows.

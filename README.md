# OfferPilot

AI-powered internship search workspace for applications, contacts, follow-ups, interview prep, and workflow insights.

<p align="center">
  <img src="assets/offerpilot-logo-mark.svg" alt="OfferPilot logo" width="220" />
</p>

## Live Demo

- **Production Demo:** [offerpilot-production.up.railway.app](https://offerpilot-production.up.railway.app)
- **Source Code:** [github.com/zhangxinyi72/offerpilot](https://github.com/zhangxinyi72/offerpilot)

## At a Glance

OfferPilot turns internship search into a structured operating system.

Instead of bouncing between spreadsheets, notes, email drafts, and reminders, the product brings applications, networking, follow-ups, prep, and AI assistance into one focused workspace.

### Feature Preview

- **Overview / Home:** weekly direction, action inbox, upcoming interviews, and shortcut actions
- **Pipeline:** structured application tracking across `Applied`, `Screen/OA`, `Interview`, `Offer`, and `Reject`
- **Contacts:** lightweight CRM with follow-up history, next-touch reminders, and referral drafting
- **Insights:** workflow-focused metrics and pipeline visibility
- **AI Copilot:** chat-based guidance, quick capture extraction, and referral message generation

## Project Screenshots

### Live Deployment on Railway

![Railway Deployment](assets/readme/railway-deploy.png)

### Production Service Status

![Railway Service](assets/readme/railway-service.png)

## Overview

OfferPilot is a career operations workspace designed for internship search.

Instead of managing applications across spreadsheets, notes apps, email drafts, and scattered reminders, OfferPilot brings the full workflow into one system:

- track applications in a structured pipeline
- manage networking contacts like a lightweight CRM
- capture follow-ups and referral requests
- prepare for interviews
- use AI to summarize, extract, and draft

The product is built as a portfolio-grade MVP and is already deployed as a working web demo.

## What Problem It Solves

Internship search is often fragmented and manual.

Common pain points:

- applications are tracked in one place, notes in another, and networking in another
- follow-ups are easy to forget
- interview preparation is disconnected from the application workflow
- manually entering data is repetitive and slow
- referral asks and follow-up emails take time to draft every time

OfferPilot addresses this by creating one focused workspace for:

- application tracking
- next-action management
- contact follow-up
- interview planning
- AI-assisted workflow acceleration

## Core Features

### 1. Home / Overview

- weekly direction and top priorities
- action inbox
- upcoming interviews
- shortcut entry points into the workflow

### 2. Pipeline

- kanban-style application tracking
- separate stages for `Applied`, `Screen/OA`, `Interview`, `Offer`, and `Reject`
- interview round support
- quick capture for fast application entry

### 3. Contacts

- lightweight networking CRM
- follow-up log with date, type, next follow-up, and notes
- referral status and referral target
- AI-generated referral draft

### 4. Insights

- pipeline visibility
- conversion-oriented metrics
- workflow-focused analytics

### 5. Account System

- sign up / sign in / sign out
- password reset flow
- user-level data isolation

### 6. Multilingual UI

- English / Chinese language toggle
- localized labels and interface text

## AI Capabilities

OfferPilot uses **Hugging Face Inference Providers** with **Qwen/Qwen2.5-7B-Instruct**.

AI currently powers three main workflows:

### AI Career Copilot

- answers questions about the current tracker
- suggests priorities, follow-ups, and next actions
- summarizes pipeline status and risks

### AI Quick Capture

- converts natural language input into a structured application draft
- reduces manual form filling

Example:

> "TikTok Business Analyst Intern applied yesterday from LinkedIn, round 1 next week"

### AI Referral Drafting

- uses contact context + tracker context
- suggests a relevant referral target
- drafts a ready-to-send referral ask

## Product Direction

OfferPilot is not just a tracker.

It is being developed as a **career command system** with a hybrid architecture:

- deterministic product logic for state, reminders, and workflow
- LLM assistance for understanding, extracting, summarizing, and drafting

This makes AI useful without replacing the source of truth.

## Tech Stack

### Frontend

- HTML
- CSS
- Vanilla JavaScript

### Backend

- Node.js
- Express

### AI

- Hugging Face Router
- Qwen/Qwen2.5-7B-Instruct

### Deployment

- GitHub
- Railway

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Add environment variables

Create a local `.env` file:

```env
HF_TOKEN=your_huggingface_token
HF_MODEL=Qwen/Qwen2.5-7B-Instruct
PORT=2727
```

### 3. Start the server

```bash
npm start
```

Then open:

```text
http://localhost:2727
```

## Deployment Notes

This project is currently deployed on **Railway**.

Railway is used instead of Vercel for the current MVP because the app still relies on a long-running Express server and file-based local persistence.

For deployment, make sure to configure:

- `HF_TOKEN`
- `HF_MODEL`
- `NODE_ENV=production`

If persisting file-based data in Railway, mount a volume to:

```text
/app/server/data
```

## Current Data Model

The current MVP stores user data in a server-side JSON file for simplicity.

This is practical for a demo and internal testing, but the next production step is:

- migrate persistence to Supabase / Postgres
- formalize application, contact, follow-up, and task tables
- support more scalable multi-user behavior

## Roadmap

Planned next steps:

- contacts follow-up queue
- next best action recommendations
- richer interview prep kits
- stronger insights definitions
- Supabase-backed persistence
- more production-ready deployment architecture

## Why This Project Matters

OfferPilot demonstrates product thinking, UX design, full-stack execution, and practical AI integration in one system.

It turns a traditional internship tracker into a working AI-enabled workflow product with:

- clear product structure
- real user actions
- account support
- multilingual UX
- deployable backend
- practical AI value

## Repository Structure

```text
.
├── assets/
├── js/
│   ├── features/
│   ├── main.js
│   └── services/
├── server/
│   └── index.js
├── styles/
├── index.html
├── script.js
├── styles.css
└── package.json
```

## Author

Built by **Xinyi Zhang** as an AI + product + full-stack portfolio project.

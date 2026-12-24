# AI lead qualification and follow-up

**Commercial implementation · n8n, Gmail API, OpenAI and Google Sheets**

A software agency received dozens of inquiries each week. Sales staff read every email to find buyers ready to start. Good opportunities could sit behind vague requests, and follow-up depended on someone remembering the thread.

The agency wanted faster replies, consistent qualification and a shared view of activity without adding sales staff or adopting a full CRM.

## How the workflow works

~~~mermaid
flowchart LR
  G[Gmail API] --> N[n8n]
  N --> O[OpenAI extraction and scoring]
  O --> T{Lead tier}
  T --> R[Personalized reply]
  T --> C[Google Sheets CRM]
  R --> D{Reply received?}
  D -->|No| F[Tier-based follow-up]
  D -->|Yes| S[Stop follow-up]
  F --> C
~~~

n8n passes the email body to OpenAI to extract sender details, budget, timeline and intent. The model assesses readiness and potential value. Sheets keeps the lead, score, status and activity together so sales can inspect the decision and follow the conversation.

| Documented tier | Synthetic signal | Example reply strategy |
| --- | --- | --- |
| A · Sales-ready | Approved budget and a proposed start month | Invite the buyer to a kickoff call |
| B · Needs qualification | Pricing question with no scope | Ask about requirements |
| C · Low fit | Unrelated vendor pitch | Close politely |

The workflow checks for a response before following up. The project account reports **60%+ less manual triage** and a change from hours to minutes for replies. The underlying timing records and measurement period are unavailable.

## Reliability and scope

The original score scale, follow-up intervals, retry policy and failure paths are undocumented. The demo consumes a tier directly. It represents the initial reply as a template choice and a later reply check as a separate eligibility flag. Only unanswered A and B leads qualify in this example. Missing reply state, provider failure or invalid output returns a review request with no outreach plan.

## Run the reconstruction

Use Node.js 22 or newer from this directory. No installation, credentials or network access required.

~~~sh
node demo.js
node --test demo.test.js
~~~

[Sample inputs](examples.json) pair synthetic messages with fixed model responses. [The planner](demo.js) validates those responses against the keywords used in [the output schema](schema.json) and prints proposed actions. [Tests](demo.test.js) inject failures and check decisions. These files are illustrative reconstructions. They contain no original client code, prompts or workflow exports.

The examples omit contact fields and return fixed error labels. They exercise routing decisions only. They cannot establish model accuracy, delivery success or production performance.

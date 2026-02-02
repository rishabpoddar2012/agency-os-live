# PRODUCT: AGENCY CLIENT ONBOARDING SYSTEM (ACOS)

## 1. The Pain Point
Agencies (Marketing, Dev, Design) lose momentum immediately after closing a deal.
*   **Current State:** Contract signed -> "Silence" -> Admin scramble -> "Welcome" email 3 days later.
*   **Consequence:** Buyer's Remorse, slower time-to-value.
*   **Goal:** "Contract Signed" to "Project Live" in < 60 seconds.

## 2. The Workflow (Architecture)

**Trigger:** Client pays invoice (Stripe) OR Signs Proposal.

**Step 1: The Brain (Orchestrator)**
*   Checks Client Details (Name, Package, Email).
*   Generates Unique Project ID.

**Step 2: Legal & Admin**
*   **Contract:** Auto-fill PDF template with client details (Python `fpdf` or similar).
*   **Storage:** Create GDrive/Dropbox Folder structure (`/ClientName/Assets`, `/ClientName/Legal`).

**Step 3: Communication Infrastructure**
*   **Slack/Discord:** Create private channel `#client-name`.
*   **Invite:** Auto-invite client email + internal team to the channel.

**Step 4: Project Management**
*   **Notion/Trello/ClickUp:** Create a new "Project Board" from a template.
*   **Tasks:** Auto-assign "Kickoff Call" task to the Account Manager.

**Step 5: The "Wow" Moment**
*   **Email:** Send a "Welcome Pack" email containing:
    *   Link to Slack.
    *   Link to Notion Board.
    *   Link to Drive.
    *   Calendar Link for Kickoff.

## 3. Tech Stack (Free/Custom)
*   **Orchestrator:** Node.js (running on this server).
*   **Database:** JSON file (local) or SQLite (for tracking clients).
*   **Integrations (APIs):**
    *   Stripe (Mock/Test mode for now).
    *   Slack API (Free).
    *   Google Drive API (Free).
    *   Gmail API (We have this).

## 4. Execution Plan (Iterative)
1.  **Build Step 1-2 (Legal/Drive):** Verify we can create folders/files programmatically.
2.  **Build Step 3 (Slack):** Verify we can create channels/invite users.
3.  **Build Step 5 (Email):** Tie it together with the welcome email.

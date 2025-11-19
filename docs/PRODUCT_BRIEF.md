# Product Brief – Chama Lite

## Problem Statement
Small Kenyan chamas often rely on WhatsApp chats, spreadsheets, or handwritten notebooks to track savings and loans. Records get lost, totals are hard to reconcile, and members lack timely visibility into balances. Treasurers need a simple digital tracker that works on any device without complicated onboarding.

## Target User
- Role: Treasurer, secretary, or proactive member of a micro-chama (5–30 members).
- Context: Limited or no dedicated accounting software, but comfortable using a smartphone or shared laptop.
- Motivation: Keep transparent, lightweight records of contributions and loans.

## Value Proposition
Chama Lite offers a clean, offline-friendly web app where a single user can manage multiple chamas, capture key transactions, and review simple reports with zero setup cost.

## Key User Stories
1. *"As a treasurer, I want to create a chama profile with its name and contribution schedule so I can organize records."*
2. *"As a treasurer, I want to add members and their contact info so I can track who participates."*
3. *"As a treasurer, I want to record monthly contributions so I can track who has paid."*
4. *"As a treasurer, I want to track loans issued to members and mark repayments so I know outstanding balances."*
5. *"As a member, I want to see how much each person has contributed and borrowed so we can stay accountable."*
6. *"As a treasurer, I want to export all chama data to JSON so I can back it up or share it."*

## Non-goals
- Full-fledged accounting or interest calculations beyond totals.
- Multi-user authentication or role-based permissions.
- Integrations with mobile money, SMS, or WhatsApp bots.
- Automated loan schedules, penalties, or investment tracking.
- Complex charting/visualization libraries.

## Measures of Success (MVP)
- A treasurer can create at least one chama and persist data locally across browser sessions.
- Members, contributions, and loans can be added, viewed, and edited/repaid without page reloads.
- Reports tab clearly displays per-member totals and net positions.
- Export/Import workflow successfully preserves the full dataset.

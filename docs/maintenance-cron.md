# Maintenance & Scheduled Jobs (Cron)

This document details the background cron architecture and automated TTL data retention in Scripture Habit.

---

## 1. Scheduled Jobs Overview

All cron endpoints require valid `Authorization: Bearer <CRON_SECRET>` headers and execute on automated schedules:

| Endpoint | Cadence | Core Responsibility |
| :--- | :--- | :--- |
| `/api/cron/sync-user-stats` | Daily | Reconciles note counters and cleans dangling group memberships |
| `/api/cron/cleanup-orphaned-cheers` | Daily | Purges cheer records referencing deleted accounts or groups |
| `/api/cron/post-ai-daily-notes` | Daily | Publishes daily study notes into dedicated AI companion groups |
| `/api/cron/cleanup-demo-sandboxes` | Hourly | Purges temporary guest demo sessions older than 1 hour |

---

## 2. Automated Message Retention (Firestore Native TTL)

Active chat messages are stamped with an `expireAt` timestamp (30 days from creation) and purged by Cloud Firestore's native TTL engine in the background.
*(Personal study notes under `users/{uid}/notes` are preserved permanently).*

---

## 3. Related Documentation

- [CI/CD & Maintenance Automation](./cicd-maintenance-automation.md)
- [Database & Security Architecture](./database-security.md)

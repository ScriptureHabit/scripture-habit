# 定期メンテナンス ＆ Cron ジョブ

このドキュメントでは、データ整合性の自動修復、および Firestore TTL によるメッセージ自動削除について解説します。

---

## 1. 定期ジョブの一覧

すべての Cron ジョブは `Authorization: Bearer <CRON_SECRET>` ヘッダーにより保護され、Vercel Cron を通じて定期実行されます。

| エンドポイント | 実行頻度 | 主な役割 |
| :--- | :--- | :--- |
| `/api/cron/sync-user-stats` | 毎日 | ノート総数や所属グループの不整合を自動修復 |
| `/api/cron/cleanup-orphaned-cheers` | 毎日 | 削除済みユーザー・グループに関連する不要なエールデータを整理 |
| `/api/cron/post-ai-daily-notes` | 毎日 | AI パートナーグループへの日課ノート自動投稿 |
| `/api/cron/cleanup-demo-sandboxes` | 毎時 | 1時間以上経過したデモ用匿名アカウントの自動削除 |

---

## 2. チャット履歴の自動整理 (Firestore TTL)

チャットメッセージには作成から 30 日後に自動失効する `expireAt` タイムスタンプが付与され、Google Cloud Firestore の TTL 機能によりバックグラウンドで自動パージされます（※個人のスタディノートアーカイブは永久保持されます）。

---

## 3. 関連ドキュメント

- [CI/CD ＆ メンテナンス自動化](./cicd-maintenance-automation.md)
- [データベース ＆ セキュリティ設計](./database-security.md)

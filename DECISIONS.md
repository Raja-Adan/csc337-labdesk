# Rendering decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| / | SSG | The introduction and navigation are identical for every visitor. Build once without a backend request. |
| /resources | Dynamic SSR, no-store | Search and pagination come from the URL. Each request reads current stock. |
| /resources/[id] | ISR, revalidate 60 seconds | Generate each item on first visit. Reuse it for a minute to reduce catalogue reads. The loan API checks current capacity at submission. Unknown IDs use the custom 404 page. |
| /dashboard | Dynamic server page with a Client Component | The server checks the session and loads equipment. TanStack Query isolates each mounted dashboard and manages the student's loan list, immediate updates and rollback. |
| /login | Static page with a Client Component | The form needs browser events, feedback and role-based navigation. |
| /staff | Dynamic SSR | Check the signed session again before showing staff account information. |
| /_not-found | Static fallback | One recovery link works for every missing item. |
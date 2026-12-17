# HUGO KID web and API security review

**Baseline audited:** 2.9.1. **Fixes packaged:** 2.9.2. Testing used an isolated local service and disposable accounts. No production, third-party or physical Android execution was performed.

## Scope and outcome

I enumerated 49 POST and PUT routes, including the linked-child status handler and two binary uploads. There are no implemented PATCH endpoints. The 47 JSON write paths have registered field allowlists. The two binary uploads use separate request and query restrictions. The review also examined GET responses, files, account-role checks and WebSocket actions where those boundaries affect the write surface.

The server takes account identity, role, school ownership and linked child identity from authenticated records. The common privilege fields `role`, `isAdmin`, `isSuperAdmin`, `permissions`, `schoolId`, `teacherId`, `parentId`, `childId`, `credits`, `coins`, `stars` and `masteryLevel` are absent from every JSON route's top-level allowlist. A few snake_case fields are necessary selectors. The handlers check teacher assignment within the school, invoice targets in superadmin-only operations, attendance membership, and parent ownership of child and class-linked records. Strict shape checks cover the nested registration, assignment and AI-history records. Other structured inputs are projected into bounded server-owned fields or checked against database membership.

## Findings and fixes

| Affected surface | Risk in 2.9.1 | Finding | Fix in 2.9.2 |
|---|---|---|---|
| JSON write routes sitewide | Medium | Handlers individually read known keys, but there was no central route contract and some nested data was accepted wholesale. | JSON router registration requires a schema, and linked-device handlers apply the same field registry. Unknown top-level fields and unsupported properties in key nested records are rejected. Request-derived ownership fields remain isolated to specific authorized actions. |
| `PUT /api/children/:id/progress`, `PUT /api/children/:id/curriculum`, `POST /api/device/status`, `POST /api/submissions/:id/review` | High integrity | Cloud backup accepted arbitrary reward records, mastery evidence and unlocked episodes. Device status accepted stars and homework totals. Grading accepted a separate star override. | Profile backup projects preferences only. Curriculum cloud sync keeps recent-question history only. Reward balances and mastery stay local and cannot be written into authoritative server records. The server calculates homework totals and grading stars. Elapsed time is still a self-reported device metric. |
| `POST /api/children/link`, teacher child/roster access and family reports | Medium | An unowned child selector could silently fall back to claiming the supplied school roster entry. Teacher child scope depended on a class assignment without a separate school match. Class rosters unnecessarily exposed private progress data. | Reject child selectors outside the caller's family. Require the teacher's school and assigned class. Remove private progress, device-call settings and already-used codes from the staff roster. Clear curriculum history on transfer to a different parent. |
| `GET /api/submissions/:id`, alongside homework submission | Medium | The parent submission detail returned the full homework representation, including answer keys for graded question types. | Serve a parent-specific homework view without answer fields. Validate submitted answer primitives and bounded matching arrays. |
| `POST /api/upload`, protected file reads and embedded homework images | High | Upload type was largely determined by the declared MIME header. Inline page images were checked by data-URL syntax. | Require a supported file type and matching signature, allowlist upload query fields, verify embedded image signatures and sizes, and serve application documents as downloads with CSP sandbox and no sniffing. Existing file ownership, child scope and class attachment checks remain. |
| `POST /api/admin/android-download` | High | Superadmin authorization and a ZIP manifest-name check did not prove an APK was the reviewed release. | Require the operator-approved SHA-256 for new publication as well as authorization and the manifest check. The operator should configure the digest from the signed build. |
| `/ws` upgrade and call, game and signaling messages | High | A linked socket was attached under a child identity and could remain a receiver after the owner's suspension. Message forwarding accepted loosely shaped data. | Re-check connection identity before sending and processing messages. Close linked sockets on parent suspension, unlink and re-pair. Remove active child sessions when media permissions or friendships are revoked. Check browser Origins, cap frame size and message rate, and project call/game data into permitted fields. Friendship, active-call state and media permissions remain required for signaling. |
| Browser AI keys, `PUT /api/admin/ai`, AI write routes and generated images | High | Browser settings persisted provider credentials and used direct provider calls. Some server credentials used plaintext settings. Generated SVG was inserted into the page DOM. | Remove browser credentials and use an authenticated rate-limited server AI endpoint. Put Gemini credentials in a header and reject redirects on provider calls. Prefer a server environment key and encrypt new dashboard keys. Reject output with no usable response, redact upstream failures, and render generated SVG as an image so it does not execute as page markup. |
| `PUT /api/admin/tts` and narration provider requests | Medium | Provider-region configuration lacked a strict hostname-token check at write time. | Validate the stored region and validate it again before building the provider URL. Reject provider redirects. |

## Verification and remaining risks

- Automated checks covered the complete write-schema registry, child/sibling scoping, parent-to-parent denial, school-admin denial on provider settings, file signatures and authenticated ranged download, normal lesson/homework flows, provider key encryption, and WebSocket call setup and linked-device suspension. School teacher access was checked against class assignment. The source review covers endpoints beyond the runtime role walkthrough. There was no observed general role-field takeover in the reviewed handlers.
- Cloud sync changes are intentional: **local coins, stars, mastery and episode completion do not transfer to a new device through the cloud**. The local app still saves them. Deploy the matching client and API together because older clients can still send the removed status fields. Verified cross-device reward or mastery portability would require an authoritative assessment and reward ledger with offline reconciliation.
- Production AI credentials and existing plaintext settings were not available for rotation. Deploy with `AI_KEY`, or use an independently stored `AI_SETTINGS_SECRET` to set a new encrypted AI key. Rotate any browser-era key that was previously used. Existing plaintext AI keys remain a compatibility fallback until migrated. Speech keys still require operator secret management. Review provider consent, retention and budget policies before allowing real child data.
- File signatures are format checks, with limited container inspection for DOCX and media. They do not provide malware scanning, safe document rendering in external apps, upload quotas, or full APK signature validation. Digest approval applies to new APK uploads. Previously served APKs require separate verification.
- WebSocket and media links still carry session credentials in query strings for compatibility with current clients. Redact them from proxy/access logs and migrate toward short-lived, resource-scoped tickets. Browser-origin validation assumes a trusted Host header or explicit PUBLIC_APP_URL. Peer game scores and device elapsed time are still client-reported display data. Review distributed token revocation, MFA for administrators, multi-instance throttling and proxy configuration on staging.
- The browser and API test fixtures use disposable data. Live provider calls, production logs, Android link/relink, real microphone/camera behavior, and calls crossing separate networks still need deployment testing.

## Write endpoint inventory

The following are the accepted top-level JSON fields. A dash indicates an empty object. Scope comes from the authenticated account and scoped lookups, except where the route documents a public credential or code flow.

| Method | Route | Accepted fields |
|---|---|---|
| POST | `/api/register` | `kind`, `terms`, `name`, `phone`, `email`, `password`, `school` |
| POST | `/api/login` | `login`, `password` |
| POST | `/api/logout` | — |
| POST | `/api/password` | `old`, `new` |
| POST | `/api/password/forgot` | `email` |
| POST | `/api/password/reset` | `token`, `password` |
| PUT | `/api/registration` | `children`, `name`, `region`, `district`, `levels`, `studentCount`, `complete` |
| PUT | `/api/school` | `name`, `region`, `district`, `levels` |
| POST | `/api/classes` | `level`, `stream`, `teacher_id` |
| PUT | `/api/classes/:id` | `level`, `stream`, `teacher_id` |
| POST | `/api/teachers` | `name`, `phone`, `email` |
| POST | `/api/teachers/:id/reset` | — |
| POST | `/api/classes/:id/students` | `names`, `name`, `birth` |
| PUT | `/api/students/:id` | `name`, `class_id` |
| POST | `/api/children` | `local_id`, `name`, `birth`, `color` |
| POST | `/api/children/link` | `code`, `child_id`, `local_id`, `color`, `birth` |
| PUT | `/api/children/:id` | `name`, `birth`, `color`, `allow_audio`, `allow_video` |
| PUT | `/api/children/:id/progress` | `progress`, `name`, `birth`, `color` |
| PUT | `/api/children/:id/curriculum` | `progress` |
| POST | `/api/children/:id/invite` | — |
| POST | `/api/children/:id/friends` | `code` |
| POST | `/api/children/:id/device-code` | `bedtime` |
| POST | `/api/children/:id/device-time` | `minutes` |
| POST | `/api/device/link` | `code` |
| POST | `/api/device/status` | `learn`, `game`, `request` |
| POST | `/api/homework` | `class_id`, `title`, `subject`, `kind`, `instructions`, `pages`, `questions`, `attachments`, `max_score`, `due` |
| POST | `/api/children/:id/submit` | `homework_id`, `pages`, `answers`, `attachments` |
| POST | `/api/submissions/:id/review` | `status`, `score`, `feedback`, `marked` |
| POST | `/api/submissions/:id/ai` | — |
| POST | `/api/subjects` | `name` |
| POST | `/api/classes/:id/attendance` | `day`, `present` |
| POST | `/api/announcements` | `audience`, `title`, `body` |
| POST | `/api/children/:id/messages` | `body` |
| POST | `/api/children/:id/report/ai` | — |
| POST | `/api/billing/:id/pay` | `reference`, `method`, `payment_type`, `provider`, `account_name`, `receipt` |
| PUT | `/api/admin/plans` | `school_student_term`, `parent_month`, `pay_info` |
| POST | `/api/admin/invoices` | `amount`, `school_id`, `parent_id`, `plan`, `period` |
| POST | `/api/admin/invoices/:id/status` | `status` |
| PUT | `/api/admin/ai` | `provider`, `model`, `key` |
| PUT | `/api/admin/tts` | `region`, `enabled`, `key` |
| POST | `/api/admin/schools/:id/status` | `status` |
| POST | `/api/admin/parents/:id/status` | `status` |
| POST | `/api/admin/users/:id/reset` | — |
| POST | `/api/admin/customers/action` | `ids`, `kind`, `action`, `message` |
| POST | `/api/customer/notices/read` | `through` |
| POST | `/api/ai/generate` | `task`, `level`, `subject`, `topic`, `count`, `lang` |
| POST | `/api/ai/assist` | `text`, `instructions`, `images`, `history`, `maxTokens` |
| POST | `/api/upload` | Binary body. Query `label` and scoped `child_id`. |
| POST | `/api/admin/android-download` | Binary APK with approved SHA-256. No query parameters. |

Review references. [OWASP broken object property level authorization](https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/) · [OWASP WebSocket security guidance](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)

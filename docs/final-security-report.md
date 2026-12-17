# HUGO KID 2.9.3 final security hardening

**28 November 2026 · Production NO-GO · 46% verified security readiness**

This score measures evidence for the six requested release gates. It is scoped to these gates and gives no assurance about unrelated application behavior. Each gate earns one point for local implementation verification and one for production-equivalent verification. Android source review earns half of its local point. The result is **5.5 of 12 points (45.8%, rounded to 46%)**. No production account, provider, scanner, alert destination, signed APK or physical handset was verified.

| Gate | Implementation and local evidence | Local / staging evidence |
|---|---|---:|
| Administrator MFA | Superadmins and active school administrators require a six-digit TOTP in addition to a password. Seeds are encrypted with a dedicated deployment key. The last accepted time step persists in SQLite. Failed attempts are limited, and enrollment or replacement revokes existing sessions. Existing password-only administrator sessions lose access. Pending school accounts can still complete billing and registration before privileged access is granted. Local HTTP tests covered setup required, missing code, successful codes, reuse rejected and pending-school approval with a fresh MFA session. Browser verification completed the sign-in, password change and sign-out flow. | 1 / 0 |
| Short-lived WebSocket tickets | The authenticated API issues a 30-second single-use ticket scoped to the selected child where applicable. The handshake no longer takes an account bearer token. Open sockets recheck the underlying session before messages and on a 30-second idle interval. Local tests verified issue, expiry, single use, legit call setup, and parent suspension disconnecting linked devices. | 1 / 0 |
| AI key migration and rotation | Runtime no longer reads legacy plaintext dashboard credentials. An operator tool encrypts legacy values, rewraps credentials with a new secret, or removes the stored copy when using an environment-managed provider key. Test migrations exercised each path with synthetic credentials. The real provider key and wrapping key were not changed. | 1 / 0 |
| Android device verification | Source and manifest assertions passed for disabled WebView debugging, mixed-content blocking, packaged HTTPS navigation restrictions, attachment chooser URI scope, frame blocking, disabled backup and cleartext, non-exported boot receiver and protected device-admin receiver. No Android SDK, signed APK, Gradle or attached device was available. | 0.5 / 0 |
| Upload quotas and scanning | Rolling per-account limit of 60 files and 200 MiB in 24 hours. Linked children share their parent quota. Four scan jobs may run concurrently per process. The app scans raw uploads, inline homework images and markup, receipts, AI image inputs, and APK uploads before storage or forwarding. Scanner outage fails closed. Local tests exercised clean, flagged and unavailable scanner results and quota rejection with a scanner fixture. No real ClamAV signatures were exercised. | 1 / 0 |
| Logging and alerting | Structured events record admin writes, MFA outcomes, WebSocket handshake denials, quotas, scan problems and AI configuration activity. Selected alerts can go to an HTTPS collector with a cooldown. Tests checked field selection, absence of credentials and cooldown using a mocked collector. The production destination and incident acknowledgement remain open. | 1 / 0 |

Thirteen automated tests passed. The browser regression also passed, including actual local account registration and administrator sign-in, 60 game launches and all 24 Jungle Quest episodes. None of these browser cases substitutes for an Android run.

## Remaining risks requiring explicit acceptance

The user has not accepted these risks. A release owner can review them after completing the deployment checks.

- TOTP is susceptible to phishing. Enrollment and recovery are operator-managed. Document an identity-verification procedure, keep two trained operators available, and keep the encryption key outside the database backups.
- Ticket issuance and WebSocket upgrades must land on the same instance. Media-download links still use account credentials in query strings. Configure proxy redaction and migrate media links separately if their exposure is unacceptable.
- Historical plaintext may remain in SQLite journals, snapshots or backups. Treat all old provider credentials as exposed to anyone with access to those copies. Rotate provider keys and apply the backup-retention policy.
- Scanner detection depends on signature freshness and supported archive limits. Daily quotas do not cap retained storage over the lifetime of an account. Previously stored files require a separate inventory and scan plan if retained.
- Alerts are throttled and sent on a best-effort basis. Forward stdout to a managed log collector and monitor delivery failures. Rooted devices and a compromised Android operating system are outside the current trust boundary.

## What must pass before production

| Requirement | Evidence to collect |
|---|---|
| Admin access | Provision a superadmin and a school administrator on staging, confirm privileged sessions require TOTP, then rehearse replacement and access restoration. Deploy the matching client and API together. |
| Provider secrets | Configure an independent MFA secret. Issue a new AI provider credential, migrate or remove the stored legacy value, verify a live staging AI request, and revoke the old key with the provider. Remove the previous encryption secret from the runtime environment. |
| WebSocket | Verify ticket issuance and upgrade through the actual reverse proxy over WSS, check log redaction, and test parent/child reloads, unlinking and reconnecting with two staging accounts. |
| Scanner and storage | Install ClamAV with a local Unix socket and current signatures. Check a clean upload, a scanner-approved inert test sample through your standard procedures, forced scanner unavailability, and local file cleanup. Measure configured ClamAV file/archive size limits and verify coverage before enabling uploads. |
| Monitoring | Route events to the intended HTTPS collector and verify receipt, routing and acknowledgement by the operator on call. Keep tokens, bodies and URL queries out of proxy logs. |
| Android | Build the release APK, independently verify the signer with Android build tools and set the approved APK digest. On a supported older handset and a current handset, verify installation and update, bridge/navigation restrictions, camera and document picker, microphone grants and denials, linked-device logout/suspension, offline relaunch and reboot. Check that the installed release is not debuggable. |

**Recommendation:** Deploy only to controlled staging. Keep public release paused until the six staging checks are recorded. The ZIP contains the source and rollout instructions. APK signing, real-provider rotation and operator setup require access to the deployment environment.

References. [OWASP MFA guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) · [OWASP WebSocket security](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) · [Android WebView bridge guidance](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges) · [Android APK signing verification](https://developer.android.com/tools/apksigner)

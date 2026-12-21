# Privacy & Threat Model

*Read this before writing a line of code, and before anyone proposes "just add a login".*

---

## 1. What we are actually protecting

A record that a named person, at a named masjid, in a town of 100,000 where the community is
tightly connected and largely knows each other, has a pornography problem.

If that leaks, the consequences are not "a GDPR fine". They are:

- A marriage ends
- A young man is unemployable in his own community
- A father cannot face his family
- Someone is blackmailed
- Someone takes their own life
- **The masjid loses the community's trust permanently, and no masjid service is ever
  confided in again**

The last one is why this is a governance issue, not just an engineering one. A breach here
does not damage a product. It damages an institution that has been trusted for fifty years.

**Design principle:** we do not build a system that is *hard to breach*. We build a system
where **there is nothing to breach.**

---

## 2. Who we're defending against — in real priority order

| # | Adversary | Likelihood | Impact | Notes |
|---|---|---|---|---|
| 1 | **A spouse, parent or sibling picking up the phone** | **Very high** | Severe | The realistic threat. Happens weekly, not theoretically. |
| 2 | **A masjid volunteer with WordPress admin** | High | Severe | Curiosity, not malice. Still catastrophic. |
| 3 | **A WordPress plugin vulnerability** | High | Catastrophic | WP sites are compromised constantly. This is not paranoia. |
| 4 | **A lost or stolen phone** | Medium | Severe | |
| 5 | **A shoulder-surfer in a shared house** | Medium | Moderate | |
| 6 | **A malicious insider** | Low | Catastrophic | |
| 7 | A targeted external attacker | Low | Catastrophic | Nobody is APT-targeting a masjid. But #3 makes them a target anyway. |
| 8 | Legal compulsion | Very low | Moderate | You cannot be compelled to hand over what you do not hold. |

**Threats 1 and 2 dominate.** Almost every "secure app" design gets built for threat 7 and
is wide open to threats 1 and 2. We invert that.

---

## 3. Why WordPress is disqualified as a data store

`masjid-website.example.org` is a WordPress site. WordPress is the correct choice for a masjid website
and the wrong choice for this data, for reasons that have nothing to do with WordPress being
bad software:

- Multiple people have admin — office staff, madrassah admins, whoever built the site,
  possibly a volunteer who left three years ago and still has a login
- Plugins run arbitrary code with database access, and are updated by third parties
- WP databases are backed up to places nobody has audited, and those backups get emailed
- A single vulnerable plugin exposes the whole database
- Anyone with admin can read any custom table, and there is no meaningful audit trail
- **It is trivially easy for a well-meaning volunteer to install a plugin that emails a
  daily report to `info@`**

None of these are hypothetical. They are the normal operating condition of a community
WordPress site.

### 🚩 The red flag to watch for

At some point, someone will say:

> *"Can't we just add a login to the website and store it there? It'd be much simpler."*

The answer is **no**, and the reason is this document. Put it in front of them.

---

## 4. The architecture

```text
  ┌────────────────────────────────────────────────────────┐
  │  masjid-website.example.org  (WordPress)                        │
  │                                                        │
  │  ┌──────────────────────────────────────────────┐      │
  │  │  "Confidential Support" page                 │      │
  │  │  · Info about the service                    │      │
  │  │  · Quick-exit button                         │      │
  │  │  · A link:  "Open Sakinah"  ─────────────────┼──┐   │
  │  └──────────────────────────────────────────────┘  │   │
  │                                                    │   │
  │  NO participant data.  NO accounts.  NO database   │   │
  │  table.  NO plugin.  NOTHING.                      │   │
  └────────────────────────────────────────────────────┼───┘
                                                       │
                                    a plain hyperlink  │
                                                       ▼
  ┌────────────────────────────────────────────────────────┐
  │  sakinah.example.org   (static, separate host)   │
  │                                                        │
  │  One HTML file. No backend. No database.               │
  │  Installs as a PWA. Works fully offline.               │
  │                                                        │
  │  Serves the app, then never talks to anyone again.     │
  └────────────────────────────────────────┬───────────────┘
                                           │  one-time download
                                           ▼
  ┌────────────────────────────────────────────────────────┐
  │  THE MEMBER'S PHONE                                    │
  │                                                        │
  │   localStorage → AES-GCM encrypted blob                │
  │   Key: PBKDF2(PIN, per-device salt, 250k iterations)   │
  │                                                        │
  │   ⛔ Nothing leaves this box. Ever.                     │
  │      Zero network requests after first load.           │
  └────────────────────────────────────────────────────────┘
```

**No login. No account. No sync. No server-side anything.**

### "But then how do we know who's using it?"
We don't. That is the feature, not a gap. Engagement is measured by *asking members*
in Session 3 — the same way we measure everything else in this programme.

---

## 5. Controls, mapped to threats

| Threat | Control |
|---|---|
| **Spouse/parent picks up phone** | Neutral name + neutral icon · 6-digit PIN on open · 60s auto-lock · quick exit · no content in notifications · dark UI · decoy PIN (v1.1) |
| **Masjid volunteer with WP admin** | **There is no data on the server to read.** |
| **WP plugin vulnerability** | **There is no data on the server to steal.** App is on a separate host with no database. |
| **Lost/stolen phone** | Encrypted at rest, key derived from a PIN never stored anywhere |
| **Shoulder-surfing** | PIN masked · no content on the home screen · quick exit on triple-tap |
| **Malicious insider** | Nothing to be malicious with |
| **External attacker** | Static file host, no dynamic code, strict CSP, SRI, no third-party scripts |
| **Legal compulsion** | We hold nothing. We can honestly say so. |
| **Browser history** | Single-page app — one neutral entry, `Sakinah` |
| **Backups leaking it** | Excluded from iOS/Android cloud backup where the platform allows |

---

## 6. Crypto

Deliberately boring. **Web Crypto API only, no libraries.**

```text
  salt        := 16 random bytes, generated once per device, stored in plaintext
                 (a salt is not a secret — it exists to defeat rainbow tables)
  key         := PBKDF2-SHA256(PIN, salt, 250_000 iterations) → 256-bit AES key
  iv          := 12 fresh random bytes on EVERY write
  ciphertext  := AES-GCM(key, iv, JSON.stringify(data))
  stored      := base64(salt) || base64(iv) || base64(ciphertext)
```

- The PIN is **never stored**, never hashed to disk, never held after the key is derived
- Wrong PIN → decryption throws → *"That PIN didn't work"*. No oracle, no hint, no counter
  that reveals anything.
- No password recovery. **This is intentional and is stated up front at onboarding:**
  *"If you forget your PIN, the data is gone. We can't get it back — that's the same reason
  nobody else can."*
- Key held in memory only, discarded on lock

### Honest limitation
A 6-digit PIN has ~10⁶ possibilities. Against an attacker with the encrypted blob, unlimited
time and dedicated hardware, PBKDF2 at 250k iterations slows but does not stop an exhaustive
search. **That is an accepted risk** — it defends completely against threats 1–5 (the ones
that will actually happen) and the mitigation for threat 7 is that the blob never leaves the
device in the first place. Members who want more can set a longer PIN; the field accepts up to
12 digits.

---

## 7. Hard rules for anyone touching this code

```
✅ MUST
   · CSP: default-src 'self'; script-src 'self'; connect-src 'none'
   · All CSS, JS, fonts, icons INLINE — no external requests, ever
   · Encrypt before every write
   · Clear the key from memory on lock
   · Quick exit on every screen
   · Offline-first; must fully work in airplane mode

⛔ MUST NOT
   · fetch / XHR / WebSocket / navigator.sendBeacon — to anywhere, for any reason
   · Google Fonts, CDNs, analytics, Sentry, Hotjar, tag managers
   · Service worker that caches to a remote
   · Any word from the banned vocabulary list in the UI
   · A streak counter that resets
   · Log anything to the console in production
   · Store the PIN, or any derivative of it, on disk
```

**Code review gate:** any PR that adds a network call is rejected on sight, regardless of
what it's for.

---

## 8. GDPR / DPIA

### With the local-only architecture
The masjid **never becomes a data controller for member recovery data**, because the masjid never receives
it. This is the single biggest compliance win available, and it is free.

Still required:
- [ ] A short DPIA documenting exactly this reasoning — *"we considered storing it and
      deliberately chose not to"* is the strongest possible position with the ICO
- [ ] A plain-English privacy notice at onboarding
- [ ] Paper records (Forms 1–6) covered under the masjid's existing data policy — these **are**
      masjid-controlled and need the usual treatment
- [ ] Retention and destruction schedule for paper

### If anyone later proposes a hosted version
Then a full DPIA, a lawful basis, a processor agreement, breach procedures, SAR handling,
and Trustee approval — **all of it, before a single row is written.** Log the decision.

---

## 9. If it goes wrong anyway

1. **Contain** — take the app offline; if it's a device-level issue, contact affected members
   directly, by phone, never by email
2. **Assess** — what was exposed, whose, how
3. **Report** — ICO within 72 hours if personal data is involved; Trustees immediately
4. **Tell the members** — directly, honestly, quickly, with an apology and no minimising.
   They will find out. Better from us.
5. **Pause the service** until the cause is fixed
6. **External review** before restarting

**Rehearse this once before launch.** A tabletop exercise, one hour, with the Lead,
Safeguarding Lead and a Trustee. It is the cheapest hour of risk management available.

---

## 10. The one-sentence version

> **We built it so that the masjid holds nothing, so that a breach of the masjid reveals
> nothing, and so that a supporter can look a member in the eye and say "I can't see any of
> this" — and be telling the truth.**

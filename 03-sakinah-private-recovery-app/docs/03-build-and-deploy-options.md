# Build Options & WordPress Integration

---

## 1. The four options

| | Option | Data location | Cost | Time | Risk | Verdict |
|---|---|---|---|---|---|---|
| **A** | **Static PWA, local-only** | Member's phone | ~£60/yr | Built | Very low | ✅ **Do this** |
| B | WP plugin + custom tables | WordPress DB | ~£4k | 6 wks | **Unacceptable** | ⛔ Never |
| C | Static PWA + external backend | Supabase/Postgres | ~£8k + £30/mo | 10 wks | High | ⏸ Only if v1 proves a need |
| D | Native iOS/Android | Device | ~£25k | 4 mo | Low | ⏸ Not for a pilot |

---

## ✅ Option A — Static PWA, local-only *(recommended, and already built)*

A single HTML file on a static host. Installs to the home screen. Works offline.
All data encrypted in `localStorage` on the member's device.

**Why this is right for the pilot:**
- **Structurally cannot leak.** No server, no database, no accounts. See
  `02-privacy-and-threat-model.md`.
- Nothing touches WordPress
- No DPIA burden, no processor agreements, no breach procedures for member data
- Works on any phone — iOS, Android, old devices, no app store, no review process
- Costs a domain and nothing else
- **Already built** — `../prototype/index.html`
- Supporters can say *"I can't see any of this"* and mean it literally

**What you give up:**
- No cross-device sync *(members have one phone — this is not a real limitation)*
- No usage analytics *(deliberate — measure by asking, like everything else here)*
- Forgotten PIN = lost data *(stated up front; the same property that protects them)*
- No remote content updates without a redeploy *(fine — content changes rarely)*

### Deployment

```bash
# Subdomain, static hosting, on the existing Hostinger account
sakinah.example.org  →  one HTML file
```

Requirements:
- HTTPS, HSTS
- `Content-Security-Policy: default-src 'self'; connect-src 'none'; frame-ancestors 'none'`
- `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`
- `robots.txt: Disallow: /` + `X-Robots-Tag: noindex` — **do not let this get indexed**
- No server-side logging of request paths beyond what's legally necessary; short log retention

> Hostinger already hosts the masjid site — this is a subdomain and a static upload.
> Realistically an afternoon's work, most of it DNS.

---

## ⛔ Option B — WordPress plugin

**Rejected. Not "deprioritised" — rejected.**

Storing member recovery data in the masjid's WordPress database puts the most sensitive
information the masjid will ever hold behind a plugin ecosystem maintained by strangers,
accessible to every admin, included in every backup.

If someone proposes this because it is "simpler", hand them
`02-privacy-and-threat-model.md` §3.

### The only acceptable WordPress involvement

WordPress serves **one static page** — the public "Confidential Support" page — which:
- Explains the service
- Has a quick-exit button
- Has a contact form that emails **one named person** *(and stores nothing in the DB —
  configure the form plugin to disable local submission storage, and verify it)*
- Contains a plain hyperlink to `sakinah.example.org`

That's it. No login, no user roles, no member area, no custom post type, no database table.

```php
<?php
/**
 * Masjid — Confidential Support page.
 *
 * This page links to the Sakinah app. It stores NOTHING.
 *
 * ⛔ DO NOT add user accounts, a members area, or any custom table to this site
 *    for the support service. Member data must never enter this database.
 *    See: 03-App/spec/02-privacy-and-threat-model.md §3
 */
?>
```

Put that comment in the theme. It will outlast whoever is currently maintaining the site.

---

## ⏸ Option C — Static PWA + external backend

Only revisit if the pilot produces a concrete, member-driven need — realistically one of:
- Members genuinely want cross-device access
- Members want to share a summary with their supporter *(and asked for it)*
- Anonymous aggregate reporting is needed for funders

Then: Supabase or a small Postgres on the existing Hostinger VPS, **entirely separate** from
WordPress, with client-side encryption so the server stores ciphertext it cannot read.

**Gate:** full DPIA, Trustee approval, and a documented answer to *"what does this let us do
that local-only doesn't?"* — before any code.

---

## ⏸ Option D — Native apps

The App Store and Play Store both list an app's name publicly and put it in the member's
purchase history and family-sharing views. **A PWA installed from a browser appears nowhere
except the home screen** — which is strictly better for our threat model, as well as cheaper.

Not for a pilot, and arguably not ever.

---

## 2. Recommendation

> **Option A for the pilot. Revisit only if the pilot proves a need Option A can't meet.**

Ship the prototype as v1, use it for 12 weeks with 6–8 members, and let real usage decide
what v1.1 needs. Most of what we'd guess at now would be wrong.

---

## 3. Install instructions for members

*Shown by the supporter in Session 1, on the member's own phone. Takes two minutes.*

### iPhone
1. Open **Safari** *(must be Safari — Chrome on iOS can't install PWAs)*
2. Go to `sakinah.example.org`
3. Tap **Share** → **Add to Home Screen** → **Add**
4. Set a 6-digit PIN
5. ⭐ **Now delete the Safari tab and clear it from recently closed**

### Android
1. Open **Chrome**
2. Go to `sakinah.example.org`
3. Tap **⋮** → **Add to Home screen** → **Install**
4. Set a 6-digit PIN
5. ⭐ **Close the Chrome tab**

### What the supporter says while they do it

> *"It'll just look like an app called Sakinah. There's nothing on it that says what it's
> for. The PIN's only on your phone — I can't reset it and neither can anyone else, so pick
> something you'll remember but nobody would guess. Not your birthday."*
>
> *"And this bit matters: everything you put in there stays on your phone. It doesn't get
> sent anywhere. I can't see it, the masjid can't see it, there's no website with your name
> on it. If you delete the app it's gone completely."*
>
> *"Top right, there's an exit button. One tap and it's off the screen. Try it now."*

**Make them press quick exit in the session.** A safety feature they've never used is a
safety feature they won't find at the moment they need it.

---

## 4. Build checklist

- [ ] Subdomain `sakinah.example.org` created, DNS pointed
- [ ] Static hosting configured, HTTPS + HSTS
- [ ] Security headers set and **verified with `curl -I`**
- [ ] `robots.txt` + `noindex` — confirmed not indexed
- [ ] Prototype content reviewed by the Imam *(all Islamic content)*
- [ ] Crisis numbers verified as current
- [ ] Tested: iPhone Safari, Android Chrome, one old cheap Android
- [ ] Tested: **airplane mode** — full functionality with no signal
- [ ] Tested: quick exit, PIN lock, auto-lock, export, delete
- [ ] **Verified: zero network requests after load** — DevTools Network tab, then
      airplane mode, then use every screen
- [ ] WordPress support page live with quick-exit and the link
- [ ] WordPress contact form confirmed **not** storing submissions in the DB
- [ ] Both supporters can install it on a member's phone in under 3 minutes
- [ ] DPIA written and filed

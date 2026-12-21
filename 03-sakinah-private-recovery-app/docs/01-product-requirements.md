# Sakinah — Product Requirements

*The member app for the Tazkiyah Pathway · the masjid's support service*

---

## 1. What it's for

Three jobs, in priority order. Everything else is out of scope for v1.

### Job 1 — Be there at 1am ⭐
The member's own Reset Card, offline, one tap from the home screen, when they are alone,
tired and losing. **This is the reason the app exists.** If we built nothing else, this
would still be worth building.

### Job 2 — Turn a vague memory into a pattern
A 60-second nightly check-in, so that at Session 3 the member says *"it's always Sundays"*
instead of *"I dunno, when I'm stressed I suppose."* The member finds their own pattern,
which they believe far more than one we hand them.

### Job 3 — Carry the plan and the resources
Their triggers, their two changes, their replacements, their duas, the handbook, the
crisis numbers. In their pocket, offline.

### Explicitly not the job
- ❌ Not a filter or a blocker — that's a different product and doing it badly is worse than
  not doing it
- ❌ Not a monitoring tool. Nobody is watching. Ever.
- ❌ Not a social network
- ❌ Not a replacement for the human being. The app supports the pathway; it isn't the pathway.

---

## 2. The name and the disguise

**Sakinah** — tranquillity (al-Fath 48:4), and the destination of the whole programme
(*an-nafs al-muṭma'innah*).

It reveals nothing on a lock screen. It is a plausible name for a dhikr app, a Qur'an app, a
prayer-times app, or a meditation app. A spouse, parent or colleague who sees it learns
nothing.

| Surface | Value |
|---|---|
| App name / home screen | **Sakinah** |
| Icon | Abstract geometric motif. **No crescent, no book, no heart, no chain.** |
| Page `<title>` | `Sakinah` |
| PWA manifest name | `Sakinah` |
| Notification text | `Sakinah` · *"Time for your evening reflection"* — **never** content |
| Browser history entry | `Sakinah` |

**Vocabulary ban — enforced in code review.** These words appear nowhere in the participant
UI: *pornography · porn · addict · addiction · relapse · recovery · sober · clean · sin ·
haram · struggle*.

---

## 3. Non-negotiable design rules

### 3.1 No streak counter that resets to zero
This is the most important product decision in the document, and it is the thing most
"recovery apps" get catastrophically wrong.

A streak counter converts one bad night into a **visible, numerical humiliation** delivered
by the tool that was supposed to help. It is a shame engine. The member deletes the app —
right at the moment they need it most.

**Instead:**
- **"Days recorded"** — counts engagement, and *never resets*
- **A 90-day heatmap** — the shape of the pattern, not a score
- A slip is a **neutral slate square**, not red, and is labelled a **reset**

### 3.2 Quick exit on every screen
Fixed, top-right, always visible. One tap → clears the view, navigates away to a neutral
site. Also bound to a **triple-tap anywhere** and the **Escape** key.

### 3.3 PIN on open, always
6 digits. No biometric-only (a spouse's fingerprint may be enrolled on the phone).
Auto-locks after 60 seconds in the background.

### 3.4 The data never leaves the device
No account. No server. No sync. No analytics. No crash reporting. No fonts from a CDN.
**Zero network requests after load.** Enforced by `Content-Security-Policy: default-src 'self'`.

The member is told this in plain words, on the first screen, and the supporter repeats it:
> *"I can't see any of this. It's on your phone, not ours."*

### 3.5 Decoy PIN *(v1.1)*
A second PIN that opens a plausible, empty app — dhikr counter and prayer times only.
For members in coercive or unsafe home situations. **This is a real safety feature**, not a
gimmick; it is standard on domestic-abuse apps for the same reason.

---

## 4. Screens

### 4.1 Home
```text
┌─────────────────────────────────────┐
│  Sakinah                     [exit] │
│                                     │
│  Assalamu alaikum                   │
│  Tuesday · 14 Rabi' al-Awwal        │
│                                     │
│  ┌───────────────────────────────┐  │
│  │                               │  │
│  │        I NEED A MOMENT        │  │  ← large, always first,
│  │                               │  │    reachable with one thumb
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Tonight's reflection    →    │  │
│  └───────────────────────────────┘  │
│                                     │
│  Your week                          │
│  ▪ ▪ ▪ ▫ ▪ ▪ ·                     │
│                                     │
│  47 days recorded                   │
│                                     │
│  [ Reflection ] [ My plan ] [ Read ]│
└─────────────────────────────────────┘
```

**"I need a moment"** is the biggest element on the screen and is placed in the natural thumb
arc. At 1am, with the lights off, this must be findable without thinking.

### 4.2 I Need A Moment — the Reset flow
Full-screen, calm, no navigation. Sequential, one instruction at a time:

1. **Breathe** — a 4-7-8 animation, 30 seconds. *Buys thirty seconds of gap.*
2. **Stand up. Leave the room.** *(single instruction, large)*
3. **Cold water. Or wudū'.**
4. **Ten minutes** — a live countdown. *"You're not saying never. You're saying not for
   ten minutes."*
5. **Your list** — their own five actions, their own duas, their own two names
   *(one tap to message, pre-filled with their own chosen text)*
6. **After:** *"How did that go?"* → `It passed` / `It was hard but it passed` /
   `It happened anyway`

**If "It happened anyway":**
```text
   Thank you for being honest with yourself.

   Wudū'. Two rak'ah if you can.
   Istighfār once — and then stop.
   He heard you the first time.

   One line: what came just before?
   [ tired  stressed  alone  bored  angry  bad day  don't know ]

   That line is the useful part.

   Sleep. Tomorrow is a normal day, not a punishment.

                                        [ Close ]
```

**No red. No "streak lost". No exclamation marks. No sad face.**

### 4.3 Tonight's reflection — the 60-second muḥāsabah
Five taps, no typing required. Fires after Isha (local prayer time, calculated on-device).

| Question | Input |
|---|---|
| How was today? | 5 faces, neutral palette |
| Energy | 1–5 |
| How much were you on your own? | 1–5 |
| Any strong urges? | none / some / a lot |
| Anything happen? | ▫ no / ▪ yes *(neutral wording, neutral colour)* |
| *(optional)* One line | free text |

Then: *"Recorded. That's your muḥāsabah for today."*

### 4.4 Patterns
The member's own data, shown back to them — **never a score, never a judgement**.

- 90-day heatmap: shade = urge level, small marker = a reset
- Day-of-week bar: *"Sundays and Wednesdays look heavier"*
- Time-of-day: *"Most of your difficult evenings are after 10pm"*
- Correlations, worded gently: *"On days you slept badly, urges were higher."*

**Rule: patterns are described, never evaluated.** Never *"you're doing worse this month."*

### 4.5 My Plan
Everything from the worksheets, editable:
- My triggers *(top 3)*
- My two changes
- My replacements — in the moment / for the risk window
- My Reset Card — 5 actions, 3 duas, 2 people, physical reset
- My risk window
- My independence plan *(week 11)*

### 4.6 Read
Offline library: the handbook · all 8 worksheets · adhkār al-masā' with transliteration ·
the dua list · *"what to do on a bad night"* · crisis numbers · the 12-week outline.

### 4.7 Settings
PIN change · decoy PIN · notification on/off and wording · **export my data** (a plain text
file the member controls) · **delete everything** (double-confirm, genuinely irreversible).

---

## 5. Notifications

Locked down. Two only, both optional, both off by default:

| When | Text |
|---|---|
| After Isha | *"Sakinah — time for your evening reflection"* |
| Risk window start *(member-set)* | *"Sakinah"* — **just the name.** They know what it means. |

Never content. Never a streak. Never *"you haven't checked in for 3 days"* — guilt-based
re-engagement is exactly the mechanism we're trying to break.

---

## 6. Tone in the UI

| ❌ Never | ✅ Instead |
|---|---|
| "0 days clean" | "47 days recorded" |
| "You relapsed" | "Reset logged" |
| "Streak lost!" | *(nothing — the square is just a different shade)* |
| "Stay strong!" | *(nothing — no cheerleading)* |
| "You've been doing so well…" | *(nothing — implied disappointment)* |
| "Great job! 🎉" | "Recorded." |
| "Failure" / "success" | *(neither word appears)* |

**The app never has an opinion about the member.** It records, reflects, and helps.
It does not praise and it does not scold — because an app that praises you is an app that
can withdraw its praise.

---

## 7. Accessibility

WCAG 2.2 AA · works at 200% zoom · full keyboard navigation · screen-reader labelled ·
prefers-reduced-motion respected · dark mode default *(it will mostly be used at night in a
dark room — a white screen at 1am is both painful and conspicuous to anyone else in the house)*.

---

## 8. Scope

### v1 — the pilot *(prototype built, in `../prototype/`)*
✅ PIN · quick exit · reset flow · nightly reflection · patterns · plan · library ·
local encrypted storage · export · delete · offline

### v1.1 — after the pilot, if used
Decoy PIN · prayer times on-device · adhkār with audio · richer patterns ·
optional PIN-protected backup to the member's own iCloud/Google Drive

### v2 — only if members ask for it
Optional encrypted share-a-summary with a supporter *(member-initiated, one-off,
time-limited, never automatic)* · community-wide anonymous stats *(k-anonymity ≥ 20, opt-in)*

### Never
❌ Accounts on a masjid server holding recovery data
❌ Any staff dashboard showing an individual's data
❌ Anything a supporter could log into and read
❌ Push notifications with content
❌ Third-party analytics of any kind
❌ Ads, upsells, or a paid tier

---

## 9. Success measures

| Measure | Target |
|---|---|
| Members who set it up in Session 1 | ≥ 90% |
| Nightly check-in rate over 12 weeks | ≥ 60% |
| Members who used "I need a moment" at least once | ≥ 70% |
| Members who found their pattern **from the app** | ≥ 50% |
| Members still using it at 3 months | ≥ 40% |
| Members who said it made them feel watched or judged | **0** |
| Data breaches | **0** — and by design, structurally impossible |

That last row is the point. There is no server, so there is nothing to breach.

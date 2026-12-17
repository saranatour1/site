---
title: "Can your Agent join meetings without problems? Here's how to simplify the scope."
description: How I built Convex Meetings, an open-source meetings app on Convex and Cloudflare RealtimeKit.
pubDate: 2026-12-14
tags: [Convex, Cloudflare, RealtimeKit, AI agents]
draft: true
---

Convex Meetings is a very old project, about two years old. Back then I wanted to try Cloudflare's RealtimeKit, but it was still in beta, and we weren't that interested in agents at that point, so the idea got brushed off.

The motivation was simple. I wanted an open-source app that lets people call each other without being held back by their network, because networks can be a pain in the ass. Cloudflare has servers everywhere in the world, so it can send each person to the one closest to them, and the call feels like it's running on your own device, as if everyone is in the same conference room as you.

I've had so many problems with Zoom and Google Meet lagging for no clear reason. I won't say that never happened with Convex Meetings, but it was way better.

There are other options like Cal.com, but every one of them limits how many meetings you can have or how long each one can run, which is really, really annoying. RealtimeKit's pricing is in the table at the bottom, and for me it's worth it. I already pay $5 to $20 a month for Cloudflare for my personal projects, my site and a few CRMs I self-host, so it's nice to have this around when I want a quick meeting.

One thing I'll admit it's missing is custom backgrounds and noise removal. I think they could be easy to build, but I'm not sure yet how that would play out.

It also comes with some moderation in public rooms, done with Jev 1.14, which is a very interesting model. Every request to the model has zero data retention (ZDR) turned on. Transcripts are handled by Cloudflare, which is fine.

Before you say anything like: Oh, why didn't you use convex? Calls are not meant to be used in a database.

Here's how we did it.

## What Convex Meetings is

Convex Meetings is a conference app built on top of Convex and Cloudflare's RealtimeKit API. Convex does most of the heavy lifting, and Cloudflare handles the networking, so the app is more robust and snappy. It almost feels like you're in the same room as the person you're trying to reach.

The cherry on top: we use the user-agent to identify which AI is trying to join your meeting.

Each person can create 10 meetings a day, because this is mostly a personal project. If you fork it and build on it, it should just work for you, without the hassle and the problems.

It also has public rooms, if you want to run a public conference or something like that.

<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Meetings should feel snappy, almost as if they were local.<br><br>I built this neat Meetings website on top of convex + cloudflare + Tanstack start to make that happen, because I deserve better mhm-mhm. <br><br>Oh And you can add your humans to meetings https://t.co/4HvvjwVRGS</p>&mdash; Sara (@_sarant) <a href="https://x.com/_sarant/status/2123140463494398403?ref_src=twsrc%5Etfw">November 18, 2026</a></blockquote>

## The nifty works

| Part | What runs it |
| --- | --- |
| Data and backend functions | Convex |
| Web app | TanStack Start on Cloudflare Workers |
| Audio and video | Cloudflare RealtimeKit |

_Convex owns every meeting, chat and recap; RealtimeKit only carries the call._

### What each part does

These are the Convex components the app uses:

- **Convex Auth 2.0:** Google and GitHub sign-in, plus the passkey step after it.
- **Workpool:** three pools run the slow jobs: sending emails, moderation checks, and saving profile pictures.
- **Rate limiter:** caps chat, reactions, joins, invites, rings, drawing strokes and new meetings.
- **R2:** call recordings live in Cloudflare R2, and the app hands out a signed link that works for an hour.
- **Aggregate:** keeps live counts of who's waiting, who joined and who was let in for a public room's waiting room.
- **Cloudflare email component:** my own component, which sends every email through Cloudflare's Email Sending API.

These are the emails it sends:

- **Org invites:** says who invited you and to which org, with a link that works once and lasts 7 days.
- **Meeting invites:** says who invited you to which meeting, with a calendar file and a link to reply and join.
- **Cancellations:** says which meeting was cancelled, with a calendar file that takes the event off your calendar.
- **Guest invites:** a personal link to join from the browser, with no account needed.

These are the jobs Convex's scheduler runs later, with no cron jobs at all:

- **Unanswered rings:** after 30 seconds, a ring turns into a missed call.
- **Empty calls:** 2 minutes after the last person leaves, the meeting ends and its RealtimeKit meeting shuts down.
- **Agents:** an agent that stops checking in for 2 minutes is marked as gone.
- **Moderation evidence:** a reported video frame that Jev flags is kept for 7 days, then deleted. One it clears is deleted right away.
- **RealtimeKit calls:** setting up a meeting, removing someone from a call and clearing a transcript run as background jobs, so nobody waits on Cloudflare.

### Passkeys after Google or GitHub

You sign in with Google or GitHub, then confirm with a passkey every time. Convex Auth has no step-up sign-in, so we drive Convex's passkey component directly: your first visit registers a passkey, and every visit after that checks it before any page loads.

![Sign in with Google or GitHub, then the passkey step, then the app](../../assets/articles/convex-meetings/passkeys-diagram.png)

### Links made on the fly

Every invite, join and guest link carries a random secret, and Convex stores only its SHA-256 hash, so the database alone can't open anything. Meetings get a short code like abc-defg-hij, and a host can give a meeting a new link at any time without breaking old invites or recaps.

![Pressing Start now makes a new meeting with its own code and a Copy link button](../../assets/articles/convex-meetings/link-creation.gif)

### Links that expire

Each secret has its own lifetime:

- **Email invites to an org:** 7 days, and they work once.
- **Org invite links:** 1, 7 or 30 days, with an optional use limit.
- **Guest passes:** 30 days.
- **A ring nobody answers:** turns into a missed call after 30 seconds.

![How long each kind of link lives: 7 days, up to 30 days, 30 days and 30 seconds](../../assets/articles/convex-meetings/link-lifetimes.png)

### Workpool for the slow jobs

Three workpools keep slow work off the request:

- **Email:** 2 at a time and never retried, because Cloudflare's email API has no idempotency key, so a retry could send twice.
- **Moderation:** 10 at a time, up to 4 tries with backoff.
- **Avatars:** 5 at a time, retried.

![A request hands slow jobs to three workpools, and each result is written back to Convex](../../assets/articles/convex-meetings/workpool-diagram.png)

_a request queues a job, the workpool runs it, and the result lands back in Convex._

### Emails through Cloudflare

Emails go out through my own Convex component, [@sarant/cloudflare-email-component](https://www.npmjs.com/package/@sarant/cloudflare-email-component), which sends them with Cloudflare’s Email Sending API. It runs on the email workpool, so sending never holds up the request. To use it, you need a Cloudflare account ID, an API token with the Email Sending: Edit permission, and a from address on a domain you’ve added to Cloudflare. Invite emails stop at 2,700 a month, to stay inside Cloudflare’s free usage.

![A meeting invite email with a join link and the calendar file](../../assets/articles/convex-meetings/invite-email.png)

![A cancellation email, with the meeting removed from Google Calendar](../../assets/articles/convex-meetings/cancel-email.png)

### Rate limiter

Convex's rate limiter component guards anything people could spam: chat, reactions, joins, invites, rings and drawing strokes. Most limits are token buckets, so short bursts are fine. Creating meetings is a fixed window of 10 a day per person.

![The rate limits per minute, per hour and per day, side by side](../../assets/articles/convex-meetings/rate-limits.png)

### Convex is the real-time part

RealtimeKit carries the audio and video, and Convex keeps everything else live. RealtimeKit's webhook writes one row per connected device, so who's in the call is a Convex query that updates by itself. Chat, the live transcript, drawings on screen shares and agents' presence are Convex rows too. When the last person leaves, Convex waits two minutes, then ends the meeting.

_GIF goes here: someone joins, and the people list updates on another screen._

### Inside and outside the auth wall

The landing page and public rooms render on the server and need no sign-in, so link previews, search engines and agents can read them. Invite, join and guest links open without an account too. Everything else sits behind sign-in and the passkey step, and Convex checks every call, not just the page.

![Which pages are public, which open from a link, and which need sign-in and the passkey](../../assets/articles/convex-meetings/auth-wall.png)

## Scheduling across time zones

AI agents are really bad at anything to do with time. Ask one to work out a meeting time across time zones, and it tends to overcomplicate it.

Luxon is a package I've used for a really long time, because I don't want to deal with converting dates and times myself. It does the math for me, and it's built on Intl, which is already native to the browser: Intl.DateTimeFormat and Intl.RelativeTimeFormat.

Two tools split the time work. Luxon does the math: on the Convex side it checks that a time zone is a real IANA zone, turns a meeting's time in its own zone into an exact moment, works out repeating meetings, and writes the times in calendar invites and emails. Intl does the showing in the browser: it reads your time zone from the browser, and the calendar formats every time with Intl.DateTimeFormat, so you get a 12- or 24-hour clock depending on your locale.

What that looks like for the person:

- **Invites and emails:** the time is written in the meeting's own zone with its offset, like "Tue, Dec 15 at 13:10 GMT+2".
- **Calendar:** it opens in your browser's time zone, and you can add more zones beside it.
- **Find a time:** each person's row uses their own zone. If their profile zone and the zone their browser last reported don't match, the row says "Time zone not confirmed", and tapping it shows what your time would be for them in each zone.
- **Repeating meetings:** if a slot moves on someone's clock between one week and the next, like after a daylight saving change, Find a time lists who it changes for.

![Scheduling a meeting with two time zones side by side](../../assets/articles/convex-meetings/scheduling-two-time-zones.gif)

![The meeting's settings in the schedule form](../../assets/articles/convex-meetings/meeting-settings.png)

You can also change the settings before the meeting even starts: who can join, who can invite others, Protected, the live transcript and slow mode in chat.

![The meeting page before the call starts, with the Access settings](../../assets/articles/convex-meetings/meeting-access-before-start.png)

### How we know the time is right

Every meeting time is saved as an exact moment in UTC plus the meeting's time zone name, like Asia/Hebron. No one, person or agent, does the offset math by hand.

- **Checks in Convex:** it turns away an unknown time zone, a start that isn't HH:mm, a meeting shorter than 5 minutes or longer than 12 hours, and one that runs past midnight.
- **Agents give the wall time:** the schedule tool takes a local time like 2026-11-20T15:00 and a time zone, and Luxon does the rest. If Luxon can't read the time, the agent gets the reason back and can try again.
- **Tests:** 10:30 in New York reads as 16:30 in Berlin in November, and 15:30 in March, after US clocks change and before Europe's do.

### How we know the invite went out

- **One event per meeting:** every invite email carries a calendar file with the time in the meeting's own zone and an ID tied to the meeting code, so calendar apps keep one event instead of piling up copies.
- **Updates that stick:** each reschedule, repeat, removal or cancel bumps a sequence number, so calendar apps apply the change instead of ignoring it as old. A cancel goes to everyone who hadn't declined.
- **Send results:** org and guest invites save what Cloudflare's email API sent back, and a failed org invite shows "Email not sent" with the reason on the Members page.
- **Replies in the app:** each invitee is pending, going or not going in Convex Meetings itself. Replies from someone's calendar app aren't read back.

## Calls in the browser

_RealtimeKit presets, the webhook that tracks who is in the call, ringing a teammate, and meetings that end two minutes after the call empties._

## Drawing on screen shares

_Excalidraw-style marks synced as Convex rows, undo and redo, and saved snapshots on the recap._

![Annotating on someone's screen share during a call](../../assets/articles/convex-meetings/screen-share-annotate.gif)

![Drawing on the Excalidraw whiteboard during a call](../../assets/articles/convex-meetings/whiteboard-drawing.gif)

## Recaps

_Summary, transcript in Convex storage, recordings in R2, and when each person joined and left._

![A meeting recap: the summary, the chat and the transcript](../../assets/articles/convex-meetings/recap-scroll.gif)

## Guests, roles and access

_Guests without accounts, roles and permissions, invite links, domain join, and the passkey step after Google or GitHub sign-in._

## Public rooms and moderation

_Rooms anyone can enter, the waiting room, slow mode, and Jev checks through the Convex AI Gateway with strikes and bans._

## AI agents in calls

_Agents like Claude join through a guest link as watchers, read the live transcript and chat, and show up with their app icon._

You can bring your own AI agent into a call, as long as it can use a browser. It joins through the meeting’s guest link with Watch only, so it needs no camera or mic, and it reads the live transcript and the chat as plain text. That’s enough for it to take notes or transcribe the meeting.

![An AI agent joining the call, shown in the People list](../../assets/articles/convex-meetings/ai-agent-joins.png)

![The AI agent inside the call](../../assets/articles/convex-meetings/ai-agent-in-call.png)

![The meeting chat with the AI agent's reply](../../assets/articles/convex-meetings/ai-agent-meeting-chat.png)

![The AI agent's own chat after it joined the call](../../assets/articles/convex-meetings/ai-agent-chat.png)

## Wrapping up

So what did we learn from this project? Mostly that you can do pretty much anything with Convex, as long as you know how to glue things together.

This project leans on Convex components: the workpool, the rate limiter, R2, and the Cloudflare email component I released. Convex Auth 2.0 handles sign-in. Using Cloudflare’s RealtimeKit with Convex was easy, and the app feels smooth. Simple things that are native to the browser go a long way too, like Intl.DateTimeFormat for times, and the user agent to tell AI agents apart from the people using the app.

There’s also moderation with Jev, especially in public rooms, because people love to put their own weird things into chats and names, and who knows, this might get abused. Jev checks chat messages, guest names and video in public rooms.

You’re welcome to try it out at [convex-meetings.stream](https://convex-meetings.stream). Better yet, [fork it on GitHub](https://github.com/saranatour1/convex-meetings) and change it so it matches your own requirements.

## Pricing breakdown

Calls run on Cloudflare RealtimeKit, and everything else runs on Convex. Both give you free usage every month before they charge anything.

### Cloudflare RealtimeKit

| What | Included |
| --- | --- |
| Call minutes | 10,000 minutes a month |
| Transcripts | 10,000 Workers AI Neurons a day |

Source: [RealtimeKit pricing](https://developers.cloudflare.com/realtime/realtimekit/platform/pricing/), as of Dec 13, 2026.

### Convex

Free & Starter is $0 a month, and Starter pays as you go once you pass the free usage. Professional is $25 per developer a month. Jev moderation goes through the Convex AI Gateway, which needs Starter or Professional and costs the same as OpenRouter.

| What | Free & Starter | Professional |
| --- | --- | --- |
| Function calls | 1M included, then $2.20 per 1M | 25M included, then $2 per 1M |
| Action compute | 20 GB-hours included, then $0.33 per GB-hour | 250 GB-hours included, then $0.30 per GB-hour |
| Database storage | 0.5 GB included, then $0.22 per GB | 50 GB included, then $0.20 per GB |
| File storage | 1 GB included, then $0.033 per GB | 100 GB included, then $0.03 per GB |
| Database I/O | 1 GB included, then $0.22 per GB | 50 GB included, then $0.20 per GB |
| Data egress | 1 GB included, then $0.132 per GB | 50 GB included, then $0.12 per GB |

Prices are for US East; other regions cost 1.3x. Source: [Convex pricing](https://www.convex.dev/pricing), as of Dec 13, 2026.

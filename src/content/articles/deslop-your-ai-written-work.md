---
title: "Deslop your AI-written work"
description: What to check when an AI agent writes your code, from a chat app I had Claude build three ways.
pubDate: 2026-12-22
tags: [AI agents, Convex, React]
shared:
  - platform: x
    url: https://x.com/_sarant/status/2135355501244232008
ogIcon: ../../assets/articles/deslop-your-ai-written-work/cover.png
draft: false
---

Big applause to posthog, they wrote a similar article whilst me writing this.

<https://posthog.com/newsletter/feature-of-claude>

Vibe coding can be stress relieving sometimes, but most of the time you just don’t know if what you’re doing is correct, and verifying can be hard when you don't have the experience or the knowledge.

<figure>

![A man turning down a brain held out to him, saying "No thanks, I use AI"](../../assets/articles/deslop-your-ai-written-work/no-thanks-i-use-ai.png)

<figcaption>Happy opus 5.6 just dropped everyone</figcaption>
</figure>

I’ve been using AI extensively for the past six months now, at work and on a personal level: catching up with emails, messages and everything else. What I’ve seen is that, guidelines or no guidelines, agents overcomplicate things to the point where it gets mentally draining.

Agents don’t like to work in a structure. They take the shortest path from point A to point B, or the fastest possible option. Sometimes that means they leave out details. Which sometimes could cost you more iterations, and hence more money.

There’s a huge debate right now about whether AI agents are good at writing code, companies are racing the wind to have the best experience for people to use agents, skills, guidelines are hard to master today.

I don’t think there’s one right way to do everything in life. There are multiple ways to solve a single problem. But, like I said earlier, if you don’t know how to start or how to structure your ideas and your way of thinking, you will reach a point where you stop caring about the details and everything looks correct to you, mainly because you think whatever was generated for you is “the real deal”. That usually isn’t the case.

I’m talking from my own experience here. I’ve been a web developer for over four years, I was an electrical engineer before that, and I’ve switched jobs and professions more times than I can count. From all that time testing and working with web browsers, hardware, software systems, I know for a fact that most of us who can’t build an app from scratch without AI won’t think about the smallest of details.

I’m not saying I’m perfect, or that what I’m doing with AI right now is perfect (or even correct). Of course it isn’t. But here are some of the things I think everyone should at least know about, when dealing with AI-generated code.

I did a thing for learning purposes. I started a completely fresh agent that doesn’t know anything about me or my previous memories, as if I’d just made a new account, and asked it to make me something. Here are my results.

### How do i know the code is correct?

Let’s look at it from the point of view of someone who’s just trying to create a simple chat app. If you’re putting a chat app out there without knowing what you want it to do, you’re probably not thinking about security either.

If you don’t know anything about code, frameworks, JavaScript, HTML or CSS, what’s the first thing you’d type into an AI agent’s chat box to get this done? You’d ask: “Can you build me a chat app?”

What I usually tell people is to stop asking an AI agent **open-ended questions** when you want something built. Tell it what to build. Asking a question is the start of all your problems. It’s like you’re debating whether that’s what you actually want to achieve.

### The vague version

I asked Claude to build me a chat app in two versions, and in both cases it assumed what it wanted to assume.

In the vague, terribly bad version, I wrote: “Can you build me a chat application, please? I want it for me.” It assumed I was making a chat app for myself to chat with AI, and decided to make an artifact.

<figure>

![The prompt "can you build me a chat application please, I want it for me" and Claude starting to build a private AI chat page](../../assets/articles/deslop-your-ai-written-work/version-1-prompt.png)

<figcaption>Version 1, showing what the thought process is</figcaption>
</figure>

It built me a personal chat app for talking with Claude, as a Claude artifact, with old chats in a searchable sidebar and a green layout.

### What went wrong

The first thing we see is that it **defaulted to HTML.** There’s nothing wrong with HTML, CSS and JavaScript. But if you’re building something with Claude Code, or AI in general, and you want it to be fast, detailed and make sense for the people using it, this won’t scale well.

![The first chat app: a Claude artifact for chatting with Claude, with a green layout](../../assets/articles/deslop-your-ai-written-work/version-1-result.png)

I’ve noticed it sanitizes the text with it’s own rules, instead of using Rehype, or something else well known.

### How I could’ve steered it

- Say what kind of chat app you want and who it’s for, instead of “I want it for me”.
- Say where it should run, so you’re not locked into Claude artifacts.
- Name the stack: Convex, React, and Tailwind instead of plain CSS. Or ask what stack should I go for?
- Give it a design system to follow, like shadcn/ui or COSS UI, so it doesn’t go straight for vibrant colors. Or ask it to make one for you.
- Ask it to use regular packages, like a Rehype for Markdown sanitizer, instead of writing its own. And check if they are safe to use in socket.

### The almost not so vague version

In this version, the layout is something I’d actually take a look at.

<figure>

![The prompt "build me a chat app" and Claude asking what kind of chat app, with People messaging picked](../../assets/articles/deslop-your-ai-written-work/version-2-prompt.png)

<figcaption>Version 2, it asked what kind of messaging I wanted</figcaption>
</figure>

We’re still using artifacts here. In theory, if I share it with anyone with the link, people will be able to see it and interact with it, which is good for what it’s doing.

![The second chat app: a Team chat artifact with a #general channel](../../assets/articles/deslop-your-ai-written-work/version-2-result.png)

> If you don’t care so much about the details, skip to How to deslop anything at the end

### What went wrong

But again, it defaulted to a weird design, and to HTML and CSS. The code is still awful to look at, but it’s better than before.

### The moral of both versions

- Put a little thought into the process.
- If you just want to say “hey, build me a chat app” and take whatever it one-shots, that’s on you. You do you.
- Make sure it’s usable and secure, so you don’t get hacked one day with someone using all of your usage credits.
- If you don’t know how to code, or don’t know the basics, this is going to be very hard on you.

---

### What I wanted made

I’m still posing as a beginner here, this time asking it to default to Convex for the backend, use shadcn (it thought I said chat cn for some reason), and give me the best animation it’s ever seen. I really like COSS UI for chat UX, but I always find myself going back to shadcn/ui design system.

> I’m not getting much out of the first two, so this time I want to prompt like I’m vibe coding.

### Here’s what I told it to do:

<figure>

![The vibe coding prompt asking for a Convex chat app with auth and the best animations](../../assets/articles/deslop-your-ai-written-work/version-3-prompt.png)

<figcaption>Version 3, my vibe coding prompt: Convex,</figcaption>
</figure>

### What it built

It called the app Relay. For some reason, it made the account page look as sloppy as possible. It’s not that it’s bad, it’s just that what it used is terrible in a way. I don’t understand why it always goes to that zone.

<figure>

![Relay's sign-up page: "Talk freely. Only your friends can read it." on a purple gradient](../../assets/articles/deslop-your-ai-written-work/relay-landing-page.jpeg)

<figcaption>slop landing page</figcaption>
</figure>

<figure>

![Relay's empty chat screen after signing in](../../assets/articles/deslop-your-ai-written-work/relay-dashboard.png)

<figcaption>slop dashboard</figcaption>
</figure>

### First glance

- **I told it I wanted the best animation out there,** so it went crazy on the animation and installed Motion, a whole animation library, when CSS would’ve done the job.
- It added moving blobs at the background.
- Like I expected, there’s a .env.local and a .gitignore. The .gitignore covers .env.local, but not .env or .env.prod, so a key in either of those can end up on GitHub.
- There’s a node\_modules folder and a Convex SVG.

<figure>

![A meme of the heaviest objects in the universe: the Sun, a neutron star, a black hole and node_modules](../../assets/articles/deslop-your-ai-written-work/node-modules-meme.png)

<figcaption>meme on node modules being large</figcaption>
</figure>

Still bad, but better to work with.

### Front end architecture

The problem when you’re working with AI is that it assumes you’re building a single page application. That’s fine for some use cases.

- **Screens:** four of them before you see a single chat.
- **Encryption:** end-to-end, on the browser’s Web Crypto API. That’s fine.
- **React import:** import \* as React everywhere. I’d import only the hooks a file uses.
- **Auth screen:** one 335-line file with six useState calls, and e.preventDefault() where a form action would do.
- **Chat panel:** too many useMutation calls, and a few useEffect calls it removed once I asked.

Frameworks have so many footguns, React especially. Moving from jQuery to React was a big deal back in the day, but today it doesn’t matter as much. Look out for useEffect and useState. It’s easy to end up in an infinite loop, like an effect that sets state it also depends on.

For example, this is the effect it wrote to mark a chat as read:

```tsx
const lastId = messages?.[messages.length - 1]?._id;

useEffect(() => {
 if (!lastId) return;
 const mark = () => document.visibilityState === "visible" && void markRead({ conversationId }).catch(() => {});
  mark();
 document.addEventListener("visibilitychange", mark);
 return () => document.removeEventListener("visibilitychange", mark);
}, [lastId, conversationId, markRead]);
```

The effect depends on the last ID, the conversation ID and markRead. Every new message changes the last ID, so the effect tears down, adds the listener again and calls markRead, which changes your “last read” time and re-renders the chat panel.

When I told it not to use useEffect at all, it swapped it for a hidden marker that mounts again for each new message:

```tsx
const markReadWhileVisible = useCallback(() => {
  const mark = () => document.visibilityState === "visible" && void markRead({ conversationId }).catch(() => {});
  mark();
  // I do believe this should use the Mutation observer to track that but let’s just skip this for now! 
  document.addEventListener("visibilitychange", mark);
  return () => document.removeEventListener("visibilitychange", mark);
}, [conversationId, markRead]);

{lastId && <span hidden key={lastId} ref={markReadWhileVisible} />}
```

That’s still an effect, hidden in a ref callback, and it still runs again for every new message. useCallback only keeps the same function between renders, so it doesn’t fix that.

The other usual problem is re-rendering. Here’s what Chrome’s paint flashing shows when I send a few messages:

![Chrome's paint flashing while sending a few messages in Relay](../../assets/articles/deslop-your-ai-written-work/paint-flashing.gif)

Some sends only repainted the new message, which is what we want to happen. Others repainted the whole message list again, which is an effect we don’t want.

Its first fix only counted a few of its own components, against mock data, and reported renders dropping from 90 to 9. When I told it it was still re-rendering every message, **it admitted the check only counted a few of its own components.**

So I had Claude fix it, and then prove the fix. It rebuilt the old code, added DevTools-style highlighting that outlines everything that re-renders, and sent 20 messages to each version in a local copy of the app, with the CPU slowed 4x to act like a mid-range phone. These are per message, as medians:

| | Before | After |
| --- | --- | --- |
| Components re-rendered | 350 (312–386) | 78 (78–80) |
| Main-thread time | 142 ms | 78 ms |
| Enter to bubble on screen | 166 ms (worst 210) | 96 ms (worst 127) |
| Highlight boxes on one send | 108 | 35 |

Here’s one send in each version. The pink boxes mark what re-rendered.

Before:

<figure>

![One send in the old version: pink boxes around every message, the header, the sidebar and the message box](../../assets/articles/deslop-your-ai-written-work/rerender-before.png)

<figcaption>old screen</figcaption>
</figure>

After:

<figure>

![One send in the new version: pink boxes around only the newest messages, the chat's row in the sidebar and the message box](../../assets/articles/deslop-your-ai-written-work/rerender-after.png)

<figcaption>new screen</figcaption>
</figure>

In the old version, one send re-rendered the whole screen: every message row, the header, the pinned bar, the sidebar, the search box and the footer. In the new one, only the previous message, the new message, that chat’s row in the sidebar and the message box re-render.

On a phone you’ll probably feel it: each message shows up about 70 ms sooner, and the app does about half the work. On a fast laptop you won’t notice. You’ll notice it most in long chats. The old code re-rendered every loaded message, so it got slower as a chat grew. The new one doesn’t.

## So why do we care about re-renders?

Before:

- The chat list loaded at the top of the app, in Messenger, so every new message re-rendered the whole app.
- The chat, the messages and the decrypting lived in one component, so any change, even your “last read” time, re-ran all of it.

After:

- Each query moved into the component that renders it.
- The header and message list watch only their part of the chat’s info.
- The chat list’s usePaginatedQuery call didn’t change, only where it’s called did.
- The agent put memo everywhere, and memo isn’t free: React still compares props on every render.

It also added macOS-style scrollbar rules to index.css, and dropped the scrollbar-thin class from the message scroller, because that class was overriding them.

The front end is usually the first thing you want to look at, because in my experience that’s where agents mess up the most. (because they only see text, they don't see images)

When we asked it to follow a certain structure or a certain design system, it followed that design system well and made reasonable-looking changes.

here's the after:

![Relay's chat screen after the cleanup](../../assets/articles/deslop-your-ai-written-work/relay-after.png)

It still has a few problems. There’s a weird line at the top, near the button that closes the sidebar, that’s not supposed to be there. That’s how you know the AI sometimes goes off the wazoo when it’s doing its thing.

![Relay's chat screen, with the stray line near the button that closes the sidebar](../../assets/articles/deslop-your-ai-written-work/relay-sidebar-line.png)

I also flagged that the layout was too large for the screen, because it looked way too expanded. It fixed it, but there are still a few problems:

![Relay's chat screen after the layout fix, still larger than it needs to be](../../assets/articles/deslop-your-ai-written-work/relay-layout-fix.png)

It’s still too big, but it’s better than before. Still not perfect, but good enough.

## How to deslop it

- Look at the front end first. That’s where agents mess up the most.
- Don’t assume you’re building a single page app.
- Import only the hooks you use, so you can see what a file depends on.
- Split large files, like the auth screen, into smaller ones.
- Use form actions instead of e.preventDefault(), and don't use useEffects to auto complete a form, there are HTML events for that.
- Use useEffect only to sync with something outside React, don’t wrap everything in useCallback, and don’t add useState for something you can calculate.
- Give it a structure or a design system to follow.

### Back end architecture

As expected, used 4 tables, and all these tables contain duplicate rows that could've been a relational table.

Then there’s the list query that loads a chat’s messages. It takes the latest 150 messages of a conversation using withIndex, which is fine, and reverses them so the oldest shows first. Reversing is normal. The cap is the problem: anything older than the last 150 messages never loads.

<figure>

![The list query: it takes the latest 150 messages with withIndex and reverses them](../../assets/articles/deslop-your-ai-written-work/list-query-take-150.png)

<figcaption>bad code example, didn't follow convex's own guidelines</figcaption>
</figure>

It should be a paginated query. A paginated query returns one page of messages plus a cursor, so the app loads the next page only when you scroll up, and nothing gets cut off.

In general, you shouldn’t load 10k rows into the browser. That would break your browser, and it’s expensive on your database. Use paginated queries for anything that grows. .take() is fine for a small, fixed list, and only in rare cases have I seen a good case for collecting all the data.

This is what the list turned into:

<figure>

![The list query rewritten as a paginated query](../../assets/articles/deslop-your-ai-written-work/list-query-paginated.png)

<figcaption>shorter code, better results</figcaption>
</figure>

## Cleaning up the schema

Funny enough, convex has relational models, and I always see myself going back to clean the relations from that perspective, I suggest reading this article from stack that explains relationships in convex:

<https://stack.convex.dev/functional-relationships-helpers>

- **users:** the four optional key fields became one keys object. A user is either just signed up, or set up with a required username and keys. Before, a half-saved set of keys could lock the account out.
- **conversations:** a DM always has a dmKey, and a group always has a title. createdBy is gone because nothing read it, and lastMessageId is gone because the messages index already knows the last message.
- **members:** gained wrapperPublicKey, so the chat list doesn’t read another user per row.
- **messages:** the deleted and pinned flags became deletedAt and pinnedAt. A deleted message keeps only who sent it, where, what it replied to and when it was deleted. Reactions only take the 8 allowed emoji.

It copied a couple of values into other tables, and that’s fine here, because they never change: the username and the wrapper’s public key.

I still recommend you don't take the "senderId" and keep it as general as possible, because you can check this against the authenticated userId.

<figure>

![Relay's Convex schema where it ended up: users, keyWraps, reactions, members, conversations and messages](../../assets/articles/deslop-your-ai-written-work/relay-schema-after.png)

<figcaption>after cleaning up the schema</figcaption>
</figure>

It’s still bad, though. but it's good enough.

### Things I’ve found agents love to slop

Matilda is another app of mine, an AI agent that creates and runs calls. Its coding agent decided Convex tables aren’t relational, which isn’t true, since you can link documents by ID. So it put everything about a call into one table. The way to deslop that is to find which fields have to leave the table, in other words, to normalize it.

Normalize your tables so you change a fact in one place, not five. Each fact lives in one table and can’t drift out of sync, and each table gets one clear job, so indexes and queries stay simple instead of digging through optional fields.

Here are Matilda’s calls tables, before and after:

![Matilda's calls tables before, two tables doing everything, and after, one table for each thing](../../assets/articles/deslop-your-ai-written-work/matilda-calls-before-after.png)

To normalize this, start with how calls should happen. A call is between me (a user ID) and an agent (a bot ID), or between the bot and someone else, which could also be a v.string() here. From there:

- Sessions, so we know what happened during each one.
- A call log that says who called who, and when.
- What happened during the call.
- Notes, recordings and statuses, each in their own table. Project and thread IDs stay as fields on the call.
- Requests (who asked, what it’s about, and hang-ups) in their own table too, in my opinion.

So the job is to name the tables and set up the relations between them: users, bots and everything else. This table needs normalizing because it’s terrible.

## How to deslop it

- Paginate anything that grows instead of taking a fixed number of rows.
- Give each kind of row its own shape instead of making every field optional.
- Index, but don’t over index a table
- Most of the time, normalize your tables so they don’t get to be too much. (and your API’s)
- You can use one HTTP in convex, if you don’t need the reactivity.

## How to deslop anything

### Start with your requirements

If you don’t know what you’re doing, you won’t know what to test for. If you know what you want, you can ask your coding agent to test against your requirements. So write down what you want before anything else.

Those requirements will change, and that’s fine. Don’t put everything in one bag. Iterate over your ideas instead.

### My go-to method

- Lay the groundwork: a few phases, issues on Linear or github issues, and one coordinator agent that hands out the work and one that checks it.
- Pick a harness that fits how you work. I use Claude Code, and Capy for coordinators and verifiers.
- Make a design system, or borrow one from shadcn/ui or COSS UI, and have your agent stick to it.
- Verify work in cloud environments or sandboxes, better than using your laptop for everything.
- I use Convex: it’s relational, realtime, and works with everything.
- Pick your tech stack early, and ask your agents questions while you plan.

## Things to look for

- **Layout:** agents love vibrant colors, huge tabs and padding that isn’t on a 4px spacing increment. Use your own design system from the start.
- **Code piled on top:** I asked Claude Opus to fix some code, and it wrote more code on top so the broken block would work. I almost didn’t notice.
- **Bloated back ends:** fewer comments, fewer lines of code and less brute forcing. Ask for results, not more code.
- **Its own numbers:** an agent will tell you something is 90% done when it’s closer to 9. Check it yourself.
- **Deslop skills:** there are skills people swear by. I haven’t used one, because I’m as stubborn as hell, and a lot of them still add fluff and terrible colors.

## Verify it works, ask your coding agent to do that

If you don’t know what you’re doing, you still need tests, and your requirements are what you test against. At some point you’ll have to check things yourself, but you can also ask agents to verify them for you.

## Set up CI/CD (if you're not doing this the first time)

CI/CD is the set of checks that runs every time you push code, before it goes live. If you’re new to coding, setting up CI/CD can get expensive, though most of them have free tiers, and a lot of  companies are trying to offer hosting at a fraction of the price. Set it up to check the things you care about:

- Tests passing or failing.
- Documentation.
- Formatting.
- No useEffect where it isn’t needed.
- No comments or JSDoc in the code, if you don’t want them.
- No secrets or .env files in the repo.
- less javascript the better

### Code review still matters

A lot of people say you don’t need code review anymore. If you don’t know what you’re doing, you do. Code review today means more than reading lines of code. You ask whether it works, whether there’s another way to do it, and whether you can make it faster. I know some teams who still live in the stone ages, and have that as a requirement.

### Protect what you ship

Invest in the boring stuff early:

- **Rate limiting:** use Convex’s rate limiter, not your own.
- **Usage limits:** cap what your hosting and AI providers can charge you.
- **A password manager:** give your CI/CD only the secrets it needs.
- **Branch rules:** nobody pushes to main directly, agents included.
- use secrets that expire, yes.
- Bot protection: Cloudflare's WAF, access.

Don’t catch errors if you don’t know what’s right and what’s wrong. write Middleware, authorization functions, scoped secrets.

Use your brain whenever you can, even if you have to stay up all night wondering whether something is right. Keep your agents working, and keep doing the strategy yourself.

### Before you ship

There are footguns everywhere, so be more careful these days about how you work things out.

- **Accessibility:** try it with only a keyboard, check contrast and alt text, and run Lighthouse.
- **Keep yourself out of your code:** no personal details or personal judgment.

I’m thinking about making a wall of shame site, with every site I think is slop on it until they fix it. You could use it to learn what slop looks like and why. Until then, read what your agents write before anyone else does.

### Wrapping up

The world still has overhead, things we haven't discovered, problems that are waiting for someone to come along and solve them, not just math problems, real life problems.

Never stop learning. you are still important.

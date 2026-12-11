---
title: "Writing voice agents with Convex: A look inside Matilda"
description: How I built Matilda, an AI assistant that actually calls you, and what voice agents taught me.
pubDate: 2026-12-10
tags: [voice agents, AI agents, Convex]
ogIcon: ../../assets/articles/matilda.png
draft: false
---

I tweeted the other day a vague post on making voice agents with convex. The reality is that you can make any type of agent you want, without the hassle of making too much bloat or breaking your back over it.

<blockquote class="twitter-tweet"><p lang="en" dir="ltr">just saying https://t.co/tvQxiE5Nm7</p>&mdash; Sara (@_sarant) <a href="https://x.com/_sarant/status/2130016688972153040?ref_src=twsrc%5Etfw">December 7, 2026</a></blockquote>


In this article, we'll be diving deep into how we can make an AI agent with convex, implementing voice agents (live, transcribe, sending voice over), rate limits (5-hour and weekly limits, or credits), image to text, image generation, generating code, and so much more. A fun one to implement is sub-agents!

We'll be diving a bit deeper into the inner workings of [Matilda](https://github.com/saranatour1/Matlida), which by the way I didn't know there's already a movie called that, it was just pure coincidence!

<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Everyone&#39;s building AI assistants.@bot and @muse are cool but can they actually physically call you? <br><br>Honoring @photonhq + @convex components<br><br>Meet Matilda my AI assistant who can actually do so many things, except for peeling a head of garlic really fast. 👇🧵 https://t.co/FNc5P2aCSJ</p>&mdash; Sara (@_sarant) <a href="https://x.com/_sarant/status/2113685696170823686?ref_src=twsrc%5Etfw">October 23, 2026</a></blockquote>

---

## Prerequisites

1. A [convex](https://www.convex.dev/signup) account
2. [AI Agent component](https://www.convex.dev/components/agent)
3. [The convex AI gateway](https://docs.convex.dev/ai-gateway/overview) (it needs a paid plan, but you can use your own API key with a model of your choice)
4. Optionally, [Photon](https://www.convex.dev/components/photon-ai/convex)
5. Your choice of frontend framework. I chose TanStack + [shadcn Minimal chat UI template](https://github.com/shadcn-ui/chatbot-template)

---

## What's the starting point?

I'm aware that most of us use AI agents these days, but this one is written for humans first. You can still copy paste the article into an AI agent to make you a custom build. I will add documentation links.

I'd start by setting up my environment (cloud or local, doesn't really matter!) with this command, in the folder where I want the project:

```bash
# If you want to see examples start from here: https://www.convex.dev/examples
pnpm create convex@latest
```

What this will do is walk you through a list of pre-added items that you can use with your project, and from there we can add more items!

My personal preference is TanStack over Next.js, but it's your choice. You don't have to use [this template](https://github.com/shadcn-ui/chatbot-template), but it's a great starting point. Another minimalistic option would be to use [this example's](https://www.convex.dev/examples/agent-playground) clone:

```bash
npx degit convex/agent my-app
```

which will then clone the Agent playground, and then you can play with it.

---

## Setting up the Agent component

You'll need an existing convex project first, which we already have from the command above.

### Installing the component

The examples here use the convex AI gateway, which is available on paid plans. On the free plan, you can use any [AI SDK provider](https://ai-sdk.dev/providers/ai-sdk-providers) **with your own API key**, stored in an [environment variable](https://docs.convex.dev/production/environment-variables).

<details>
<summary>Step-by-step guide</summary>

1. Install the component and the gateway provider:

   ```bash
   pnpm add @convex-dev/agent @convex-dev/ai-sdk-provider ai convex
   ```

2. Create a `convex.config.ts` file in your `convex/` folder and register the component with `use`:

   ```ts
   // convex/convex.config.ts
   import { defineApp } from "convex/server";
   import agent from "@convex-dev/agent/convex.config";

   const app = defineApp();
   app.use(agent);

   export default app;
   ```

3. Run `npx convex dev` once so it generates the code (including schema) for the component. It has to run successfully before you start defining agents, otherwise you'll get type errors about `components.agent`.

</details>

### Defining your first agent

To make an agent, create a new instance of `Agent`, pass in `components.agent`, give it a name (for example Basic Agent), and use `convexGateway` to get the AI model. That's all the starter needs:

```ts
import { components } from "./_generated/api";
import { Agent } from "@convex-dev/agent";
import { convexGateway } from "@convex-dev/ai-sdk-provider";

const agent = new Agent(components.agent, {
  name: "Basic Agent",
  languageModel: convexGateway("openai/gpt-5-mini"),
});
```

If you didn't know: The convex AI gateway uses OpenRouter, so any model OpenRouter supports works in the convex AI gateway by default. You can see the full list on the [models page](https://docs.convex.dev/ai-gateway/models).

That's it. The [Agent Usage](https://docs.convex.dev/agents/agent-usage) page goes into more details and options.

---

## Not just a chatbot

The agent component is more than you talking to an LLM. It comes with a bunch of things built in.

### Human agents (not included in Matilda)

[Human agents](https://docs.convex.dev/agents/human-agents) add a feedback loop to your agent: you define a tool for a human to join in and answer questions for the Agent.

### Other things you can do

- **[Tool approval](https://docs.convex.dev/agents/tool-approval):** you can make a tool wait for a human to approve it before it runs, which is great for anything scary like deleting data.
- **[Files](https://docs.convex.dev/agents/files):** you can send files in the chat, and they get saved to convex file storage for you.
- **[Rate limiting](https://docs.convex.dev/agents/rate-limiting):** more on that in the rate limits section below!
- **[Usage tracking](https://docs.convex.dev/agents/usage-tracking):** the `usageHandler` shows you how people use your agent and how many tokens they burn.

---

## Threads and streaming

The flow is the same for any chat agent: a thread holds the conversation, a mutation saves your message, an action streams the answer, and the UI listens to the thread. Since it's all convex, **the chat updates live without you doing anything extra**.

<details>
<summary>Step-by-step guide</summary>

1. Make a thread for the chat once, and keep its ID:

   ```ts
   const threadId = await createThread(ctx, components.agent, {
     title: (bot ?? project).name,
     userId: project.ownerId,
   })
   ```

2. Define the agent (trimmed down a bit from Matilda's `createAgent`):

   ```ts
   return new Agent(components.agent, {
     name,
     languageModel: modelFor(ctx, project.ownerId, model, effort),
     instructions: leadInstructions(project, members, options),
     tools: assistantTools(project, name, project),
     stopWhen: stepCountIs(EFFORTS[effort].steps),
     usageHandler: recordUsage(project, model, chargeTo),
   })
   ```

3. In an action, save the user's message:

   ```ts
   const { messageId } = await saveMessage(ctx, components.agent, {
     threadId,
     prompt,
   })
   ```

4. In the same action, stream the answer and save the deltas so the UI sees it live:

   ```ts
   const result = await agent.streamText(
     ctx,
     { threadId, userId: project.ownerId },
     { promptMessageId: messageId },
     { saveStreamDeltas: true },
   )
   await result.consumeStream()
   ```

5. Call the action from React:

   ```ts
   const send = useAction(api.chat.send)
   await send({ threadId, prompt })
   ```

6. Add a query that returns the messages plus anything still streaming:

   ```ts
   const paginated = await listUIMessages(ctx, components.agent, args)
   const streams = await syncStreams(ctx, components.agent, args)
   return { ...paginated, streams }
   ```

7. Listen to it in React:

   ```ts
   const { results } = useUIMessages(
     api.chat.listMessages,
     threadId ? { threadId } : 'skip',
     { initialNumItems: 50, stream: true },
   )
   ```

Want HTTP over websockets? `ConvexHttpClient` calls the same functions over HTTP, so nothing changes on the server:

```ts
const client = new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL)
client.setAuth(token)
await client.action(api.chat.send, { threadId, prompt })
const messages = await client.query(api.chat.listMessages, {
  threadId,
  paginationOpts: { numItems: 50, cursor: null },
})
```

One catch: HTTP has no subscriptions, so the reply doesn't stream in. You get the whole answer once the action is done and you run the query again.

</details>

### Switching between models

Since everything goes through the convex AI Gateway, switching models is changing a string. Each assistant keeps its own `model` and effort on its row, and a menu in the prompt box lets you pick from a list or go back to the default. You can even type any gateway model ID by hand, and the gateway refuses the ones it doesn't serve. Pictures, videos and `/voice` get their own pickers too.

![The model menu in Matilda's prompt box, with every model you can switch to](../../assets/articles/matilda/model-menu.png)

<details>
<summary>Step-by-step guide</summary>

1. Keep a list of the models you offer by gateway ID, each with a name and a short note:

   ```ts
   // example
   export const CHAT_MODELS = {
     'openai/gpt-5': {
       name: 'GPT-5',
       maker: 'OpenAI',
       note: 'OpenAI’s flagship.',
     },
     'google/gemini-2.5-flash': {
       name: 'Gemini 2.5 Flash',
       maker: 'Google',
       note: 'Fast and cheap.',
     },
   } satisfies Record<string, ChatModel>
   ```

2. Save the pick on the assistant with a mutation. Null means back to the default, and a typed ID has to look like `provider/model`:

   ```ts
   export const MODEL_ID = /^~?[a-z0-9-]+\/[a-z0-9._:-]+$/i
   ```

   ```ts
   handler: async (ctx, { projectId, botId, model }) => {
     const { bot } = await ownedAssistant(ctx, ctx.userId, projectId, botId)
     const patch = { model: model ?? undefined }
     if (bot) await ctx.db.patch('bots', bot._id, patch)
     else await ctx.db.patch('projects', projectId, patch)
   },
   ```

3. When you make the agent, read the pick and fall back to the default:

   ```ts
   const model =
     options.model ?? (bot ? bot.model : project.model) ?? MODELS.chat
   ```

4. Effort works the same way. Matilda sends it to the gateway as the reasoning effort, and it also sets how many steps the agent can take (4, 8 or 20):

   ```ts
   providerOptions: { convexGateway: { reasoningEffort: effort } },
   ```

   ```ts
   stopWhen: tools ? stepCountIs(EFFORTS[effort].steps) : undefined,
   ```

5. Call the mutation from the menu in React:

   ```ts
   const setModel = useMutation(api.threads.setModel)
   ```

   ```ts
   setModel({ projectId, botId, model })
   ```

</details>

---

## Voice agents

Okay, the one I tweeted about! Voice in Matilda comes in three flavours, and all of them go through the convex AI Gateway. The [voice page](https://docs.convex.dev/ai-gateway/voice) in the docs covers it. It's still in alpha, and you need `@convex-dev/ai-sdk-provider` 0.3 or later.

- **Transcribe:** hit the mic, the recording goes to storage, an action turns it into text and deletes the recording. Telegram voice notes go through the same function.

![Recording a voice message in Matilda's prompt box, with the red stop button](../../assets/articles/matilda/recording.png)

- **Sending voice over:** `/voice` and a `generate_voice` tool that reads text out loud as a clip that plays right in the chat.

![A /voice message in Matilda playing back as audio, with the costs panel open](../../assets/articles/matilda/voice-matilda.png)

- **Live:** calls in the browser. Each turn, the browser posts a WAV clip to an HTTP action, and the answer streams back piece by piece, so **she starts talking before she's done thinking**.

![A live call with Matilda in the browser, with her talking and the transcript under it](../../assets/articles/matilda/live-call.png)

For live calls, an audio chat model hears the clip and answers out loud in one request. Matilda starts it right away, and if a quick check says the question needs tools (search, reminders, etc), she drops it and answers with her tools instead, read out sentence by sentence.

The gateway doesn't do two-way live audio sessions, so every recording is its own request, and your app handles playback and interruptions. Also, the AI SDK only gives you text back from audio chat models, so for the spoken answer Matilda calls the gateway with plain `fetch`.

<details>
<summary>Step-by-step guide</summary>

1. Transcribe a recording with the gateway's transcription model:

   ```ts
   const heard = await transcribeAudio({
     model: transcriptionModel,
     audio,
     ...(language && { providerOptions: { convexGateway: { language } } }),
   })
   ```

2. Read text out loud with a speech model, then save `audio` to convex storage, same as the images:

   ```ts
   const spoken = await generateSpeech({
     model: speechModel(model),
     text,
     voice: voiceOf(model, from),
     abortSignal,
   })
   ```

3. For live calls, add an HTTP route the browser can post a turn to:

   ```ts
   http.route({ path: '/call/turn', method: 'POST', handler: callRoutes.callTurn })
   ```

4. In that HTTP action, read the clip and stream the answer back as JSON lines:

   ```ts
   const clip = new Uint8Array(await request.arrayBuffer())
   const { readable, writable } = new TransformStream<Uint8Array>()
   const writer = writable.getWriter()
   const encoder = new TextEncoder()
   const send = (event: TurnEvent) =>
     writer
       .write(encoder.encode(`${JSON.stringify(event)}\n`))
       .catch(() => undefined)

   return new Response(readable, {
     headers: { ...CORS, 'Content-Type': 'application/x-ndjson' },
   })
   ```

5. Answer out loud with an audio chat model through the gateway:

   ```ts
   const response = await fetch(GATEWAY, {
     method: 'POST',
     signal: abortSignal,
     headers: {
       Authorization: `Bearer ${await getServiceToken('ai-gateway')}`,
       'content-type': 'application/json',
     },
     body: JSON.stringify({
       model: turn.model ?? MODELS.audioChat,
       modalities: ['text', 'audio'],
       audio: { voice: turn.voice, format: 'pcm16' },
       stream: true,
       messages: [
         { role: 'system', content: turn.instructions },
         ...turn.history,
         {
           role: 'user',
           content: [{ type: 'input_audio', input_audio: { data: turn.audio, format: turn.format } }],
         },
       ],
     }),
   })
   ```

6. Each streamed chunk has `delta.audio.data` (base64 PCM) and `delta.audio.transcript`, so play the audio as it comes. Matilda wraps it as a WAV (`pcmToWav`) so the browser can play it.

</details>

---

## Rate limits and credits

I'd recommend the [rate limiter component](https://www.convex.dev/components/rate-limiter) for this, especially for token usage. The [rate limiting page](https://docs.convex.dev/agents/rate-limiting) in the docs walks through an example that limits two things:

1. **Messages:** how often a user can send a message.
2. **Tokens:** how many tokens a user (and your whole app) can burn through over time.

Check the limits before the agent generates, then use the `usageHandler` to count the real tokens once it's done. The [rate limiting page](https://docs.convex.dev/agents/rate-limiting) has the full example if you want the code.

You build a 5-hour or weekly limit with the [rate limiter](https://www.convex.dev/components/rate-limiter) component. **Each limit is a named bucket, and you give it a key**, which is the person's user ID, their email, or their IP address, depending on what you want to rate limit them on.

A token bucket gives each key a number of tokens that refill over time, with a little extra room for bursts, while a fixed window hands out the whole amount at once and resets when the window ends. A 5-hour limit is a fixed window with a period of 5 hours, and a weekly one is a fixed window of 7 days.

For credits, there's the [AI Budget component](https://www.convex.dev/components/ai-budget) on the convex components page. It tracks every AI call per user, prices it, and stops the call once that user's budget (daily, monthly or lifetime) runs out, and you can top people up with credits. In Matilda, everyone gets a monthly budget, $12 by default.

![Matilda's costs panel: the 5-hour, weekly and one-time credit limits, and what this chat cost](../../assets/articles/matilda/costs-panel.png)

<details>
<summary>Step-by-step guide</summary>

1. Register both components in `convex.config.ts` with `app.use(rateLimiter)` and `app.use(aiBudget)`.

2. Define your limits. These are two of Matilda's, one token bucket and one fixed window:

   ```ts
   export const rateLimiter = new RateLimiter(components.rateLimiter, {
     inboundText: { kind: 'token bucket', rate: 60, period: HOUR, capacity: 15 },
     phoneCall: { kind: 'fixed window', rate: 10, period: 24 * HOUR, start: 0 },
   })
   ```

3. Check the limit with a key before doing the thing:

   ```ts
   const { ok } = await rateLimiter.limit(ctx, 'phoneCall', { key: userId })
   ```

4. Set up the budget and give each person their monthly cap:

   ```ts
   export const budget = new AIBudget(components.aiBudget, {
     defaultModel: MODELS.chat,
   })

   await budget.users.setLimits(ctx, {
     userId,
     monthlySpendLimitNanos: BUDGET_USD * NANOS,
   })
   ```

5. Give the agent a budgeted model, so every call is counted against that person:

   ```ts
   const model = budget.languageModel(ctx, { userId, model: MODELS.chat })
   ```

</details>

---

## Image to text

Image to text is one of the easiest parts, because the model does the reading for you! You upload the image from your browser, it goes into convex storage, and you get back a storage ID. Pass that storage ID to the agent and ask it to pull out the text, and the answer shows up right in front of you on the main page.

It works for PDFs too, not just pictures! In Matilda there are commands for it, so you don't have to type the ask every time.

*[Image or video placeholder: uploading a picture in Matilda's chat, and the text she pulls out of it]*

<details>
<summary>Step-by-step guide</summary>

1. Upload the image from the browser. A mutation hands out an upload url with `ctx.storage.generateUploadUrl()`, and the browser posts the file to it and gets the storage ID back:

   ```ts
   const res = await fetch(await uploadUrl(), {
     method: 'POST',
     headers: { 'Content-Type': file.type },
     body: file,
   })
   const { storageId } = await res.json()
   ```

2. Pass the storage ID to the agent component, so it keeps track of the file:

   ```ts
   const { fileId } = await ctx.runMutation(components.agent.files.addFile, {
     storageId,
     hash: file.sha256,
     filename,
     mediaType,
   })
   ```

3. Save the image in the user's message as a file part, right next to their text:

   ```ts
   const { messageId } = await saveMessage(ctx, components.agent, {
     threadId,
     message: {
       role: 'user',
       content: [
         { type: 'text', text: prompt },
         { type: 'file', data: new URL(url), mediaType, filename },
       ],
     },
     metadata: { fileIds: [fileId] },
   })
   ```

4. Generate the response. If the message starts with a command, its instructions go to the agent too, then the reply streams back to the main page as it's written:

   ```ts
   await agent.streamText(
     ctx,
     { threadId, userId },
     { promptMessageId: messageId },
     { saveStreamDeltas: true },
   )
   ```

</details>

Only the message being answered sends its pictures to the model. Older ones get swapped for a short note like "picture attached earlier", otherwise every step of every reply downloads the images again, and a big PDF can push an action past the memory it gets.

If you ever hit the size limit on a mutation's arguments, don't pass the file itself. **Put it in storage first, then pass the storage ID into the mutation**, which is exactly what the upload step does.

The [files and images page](https://docs.convex.dev/agents/files) in the docs has the full example if you want the code.

---

## Image generation

Image generation is a tool! Give the agent a `generate_image` tool. It writes a detailed prompt from what you asked for, an image model on the convex AI gateway makes the picture, and the picture gets saved to convex storage so it shows right in the chat.

In Matilda you can type `/image` and describe what you want, and the command tells her to make it once and offer a tweak or two after.

![Typing /image in Matilda and the generated picture showing up in the chat](../../assets/articles/matilda/image-generation-matilda.png)

Videos work the same way with `/video`, except a video takes a few minutes. The `generate_video` tool saves a row and schedules the work. An action starts the video at the gateway and checks on it every 20 seconds, and once it's done, it lands in convex storage and shows up in the chat. **The chat keeps going while you wait!**

![Typing /video in Matilda and the 8-second video showing up in the chat](../../assets/articles/matilda/video-generation-matilda.png)

<details>
<summary>Step-by-step guide</summary>

1. Give the agent a tool with a prompt and a shape:

   ```ts
   generate_image: createTool({
     description: 'Make a picture from a description. It is saved in the workspace and shows in the chat.',
     inputSchema: z.object({
       prompt: z.string().min(1).max(4000),
       shape: z.enum(['square', 'wide', 'tall']).default('square'),
     }),
   ```

2. Make the picture with an image model from the gateway:

   ```ts
   const { image } = await generateImage({
     model: imageModel(model),
     prompt,
     size: IMAGE_SIZES[shape],
     abortSignal,
   })
   ```

3. Save it to convex storage and hand the url back to the chat:

   ```ts
   const storageId = await ctx.storage.store(
     new Blob([new Uint8Array(image.uint8Array)], { type: image.mediaType }),
   )
   return { url: await ctx.storage.getUrl(storageId), storageId, prompt }
   ```

4. Wrap the call in your budget, so every picture counts against that person. In Matilda, `metered` holds an estimate first, then charges what the gateway says it cost. You get that number from `providerMetadata.convexGateway.cost` on the result.

5. For `/video`, the tool only saves a row and schedules the work, since a video takes a few minutes:

   ```ts
   const id = await ctx.db.insert('videos', { ...video, status: 'working' })
   await ctx.scheduler.runAfter(0, internal.api.videoMake.make, {
     id,
     userId: project.ownerId,
     model,
     deadline: Date.now() + GIVE_UP_MS,
     ...video,
   })
   ```

6. The action starts the video at the gateway with `experimental_startVideo` from `ai`, then checks on it every 20 seconds:

   ```ts
   const operation = (await startVideo({ model, prompt, duration: 8, ...FORMATS[shape] })).operation
   await ctx.scheduler.runAfter(CHECK_MS, internal.api.videoMake.check, {
     ...job,
     operation: String(operation),
     deadline,
   })
   ```

7. Once it stops saying pending, download it, store it and mark the row done. The chat's video card is a query on that row, so it shows up on its own:

   ```ts
   const status = await model.getStatus({ operation })
   if (status.status === 'pending') return // check again in 20 seconds
   const { videos } = await model.download({ operation })
   ```

</details>

---

## Generating code

Matilda writes code through commands like `/convex` and `/fix`. The code has to come from the docs, not the model's memory, since APIs change all the time. So she has a `convex_docs` tool that reads the convex docs' `llms.txt`, **picks the pages that match the problem, and answers from those**. Then the chat renders the reply as markdown, and every code block gets a Copy button.

<details>
<summary>Step-by-step guide</summary>

1. Give the agent a docs lookup tool:

   ```ts
   convex_docs: createTool({
     description: 'Look up the current Convex docs (docs.convex.dev) for a Convex question or bug.',
     inputSchema: z.object({ query: z.string().trim().min(1) }),
     execute: async (_ctx, { query }, { abortSignal }) => ({
       pages: await searchConvexDocs(query, abortSignal),
     }),
   }),
   ```

2. `searchConvexDocs` fetches `https://docs.convex.dev/llms.txt`, ranks the pages by the words in the question, and returns the top three as markdown.

3. Add a command that tells the agent how to answer, like Matilda's `/convex`: look it up with `convex_docs` first, then reply with the cause, the fix as code, how to check it worked, and the docs page.

4. Render the reply as markdown, with your own code block:

   ```tsx
   <ReactMarkdown components={{ pre: CodeBlock, img: NoImage }}>
     {text}
   </ReactMarkdown>
   ```

</details>

---

## Sub-agents

In Matilda, each chat has a lead assistant, and you can add other bots to it. The lead gets an `ask_bot` tool, so it can hand a task to any of its bots, even to a few of them at the same time, then put their answers together. Each bot answers in its own thread, so you can go read what it was asked, and there's a cap on how many times the lead can ask per reply so it doesn't go wild.

Heads up, **sub-agents in Matilda aren't done yet!** I'm still working on them, but here's how to run them if you want to try it yourself.

<details>
<summary>Step-by-step guide</summary>

1. Give the lead an `ask_bot` tool, with the bots' names as the options:

   ```ts
   ask_bot: createTool({
     description: 'Hand one of your bots a task or question and get its reply. Call it several times in the same step to ask several bots in parallel.',
     inputSchema: z.object({
       bot: z.enum([first.name, ...rest.map((b) => b.name)]),
       task: z.string().describe('What you need from the bot, with all the context it needs. It cannot see the chat.'),
     }),
   ```

2. When it's called, start the bot's own thread and build an agent for it:

   ```ts
   const threadId = await ctx.runMutation(internal.api.threads.startMain, {
     projectId: project._id,
     botId: b._id,
   })
   const agent = createAgent(ctx, project, { bot: b, chargeTo: ctx.threadId, tools: false })
   ```

3. Let the bot answer, and hand its reply back to the lead:

   ```ts
   const { text } = await agent.generateText(ctx, { threadId }, { prompt: task, abortSignal })
   return { name: b.name, role: b.role, reply: text, botId: b._id }
   ```

4. Count the calls, and throw once the lead goes over its budget for the reply, so it answers with what it has.

</details>

---

## A look inside Matilda

Matilda is a TanStack app plus convex, hosted on Cloudflare. You get projects, each with a lead assistant and any bots you add, and every assistant has its own chat, model, effort and voice.

Every feature has its own folder under `convex/models`: `table.ts` for its tables, `functions.ts` for its queries, mutations and actions, and `queries.ts` for the small helpers that read. `convex/api` re-exports what the app calls, so there's one place to look.

It uses these components: the Agent, the rate limiter, workflows for `/run`, crons for recurring reminders, Resend for email, Photon for texts and calls, and Convex Auth. In production, sign-in is GitHub only.

There's only one cron! **Everything else gets scheduled for when it's due**: check-ins after you chat, price watches, daily briefings, and pages that keep themselves up to date.

![Matilda open: the sidebar with Matilda and remi, the chat, and the Details panel with her connectors](../../assets/articles/matilda/matilda-open-blurred.png)

<details>
<summary>Step-by-step guide</summary>

1. Define each table next to its feature, then pull them into the schema:

   ```ts
   import { projectsTable } from './models/projects/table'

   export default defineSchema({
     users: usersTable,
     projects: projectsTable,
     bots: botsTable,
   })
   ```

2. Re-export what the app calls from `convex/api`:

   ```ts
   import { projectsApi } from '../models/projects/functions'

   export const { list, get, save, today } = projectsApi
   ```

3. Register the components in `convex.config.ts`:

   ```ts
   app.use(agent)
   app.use(rateLimiter)
   app.use(workflow)
   app.use(crons)
   app.use(auth)
   ```

4. Keep crons for what really runs on a timer, and schedule the rest:

   ```ts
   crons.interval(
     'sweep unsaved files',
     { hours: 24 },
     internal.api.commands.sweepFiles,
   )
   ```

</details>

---

## Cherry on top: Photon

I added [Photon](https://www.convex.dev/components/photon-ai/convex) to Matilda, **so she isn't stuck in a browser tab**.

- **Phone calls over SIP:** Matilda makes real phone calls from convex. She speaks just enough SIP over TLS to Photon's SIP server, so she can ring a number you typed, say who's calling and for whom, and talk with the person about what you asked. What was said lands back in your chat when the call ends.
- **Reminders and callbacks:** she can set reminders, once or on repeat, and they can come in the chat, as a text, as an email, or by ringing you in the app. She also calls you to check in when she thinks something is owed.

![Asking Matilda to call in a minute, the reminder set with a call, and her calling with the reminder](../../assets/articles/matilda/reminder-call.png)

- **Telegram:** you message your Telegram bot, Photon sends it to convex through a webhook, and Matilda answers there, voice notes included.

![Matilda answering on Telegram](../../assets/articles/matilda/telegram-matilda-dec8.png)

- **WhatsApp:** honestly, it was a pain in the ass, so I ended up not doing it.
- **Email:** you can get your own email address on Matilda's domain, as long as the name isn't in use, and email her from there. (Shameless plug: [my component](https://github.com/saranatour1/cloudflare-email-component))

The phone calls worked with multiple numbers, and then they just stopped working all of a sudden. So no video of this one, but the guide below shows how it's done!

---

## Key takeaways

It's super easy to use components and make your own implementation of work, the ideal situation is that you use the setup to build your own customized methods.

One thing you can experiment with is making a sub-agent swarm using the batch-worker, work pool, and space out your mutations-queries, you might get something that's insanely good. Just an idea.

That's it for Matilda! Voice, rate limits, image to text, image and video generation, code from the docs, and phone calls, all on convex, with the Agent component doing most of the work. **Pick one piece and add it to your own agent. The guides above have the steps.**

You can try Matilda at [matilda-is-a-bot.app](https://matilda-is-a-bot.app/), and the code is open source on [GitHub](https://github.com/saranatour1/Matlida).

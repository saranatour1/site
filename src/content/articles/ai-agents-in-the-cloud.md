---
title: My AI Agents Kept Crashing My Mac, So I Gave Them Their Own Computers
description: How I moved my AI agents off my Mac and into short-lived cloud environments, with Convex, Cloudflare, 1Password and a bit of Capy.
pubDate: 2026-12-04
tags: [AI agents, cloud environments]
draft: false
---

I have an M4 Mac with another very old mac mini that kept on running out of memory. Every few hours I had to restart it, just because claude kept on eating everything. I wanted to find a solution, but ended up moving everything into cloud environments so here's that setup :) 

## My Pain points with AI and AI providers
**1. Agents talk too much**
No skill out there would solve this issue, as they seem to be programmed to eat up as much tokens as possible so you keep giving AI providers your money. No matter how many skills you add to it, it just doesn't work as expected. unfortunately, I haven't fixed that one. 

**2. They often go off script**
How many times has your agent said something along the lines of: "oops I wasn't supposed to do that" or "I just deleted your whole project and I shouldn't have done that". I would love if AI companies would make models that just **stick to script** instead of improvising. 

on the other hand, here's what I like.

## Why I started using my agents in the cloud
Before I found out cloud environments existed in Claude, my laptop kept crashing, I would always run into the issue of my agents reading my secrets (fixed that with 1password), **Now every agent uses a custom cloud environment that are short lived.**
It's not perfect, there's still those problems, I just don't have to deal with that on my own laptop anymore. So here's my own workflow, It uses, convex, cloudflare, and your own AI subscription (In my case it's Claude code), your Github/gitlab account, and we'll also be looking into Capy a bit.

## How AI changed the way I look 

I used to be a mid-level developer who's able to run work on their own, build workflows, tools, teach people how to use things. With AI, I can do all that quicker, with high error rate. 

Don't get me wrong, I still google things, read the docs, and read the Jsdoc people leave in comments as it's better than anything. I get that AI learns fast, but I need to be able to audit whatever it does, right?

Anyhoo let's get into it! 

## A few key notes 
- You can run claude code from your own VPS, you don't have to use what anthropic already offers, There are so many articles out there detailing how you can do that with any services out there [example from fly.io](https://fly.io/learn/claude-code-sandbox-cost/) 
- [Mike Cann](https://github.com/mikecann) built a similar approach on convex, where you can use your own account + claude! → [thread bear](https://stack.convex.dev/threadbear)


## Setting up the environment 

I recommend using the "Set up with claude" for your custom use case
<img width="2204" height="1044" alt="Claude's Edit cloud environment dialog with notes: add your GitHub repos, set network access to your frontend and backend URLs, use a separate account or scoped tokens for network secrets, add a setup script that runs the app, and add the app's environment variables" src="https://gist.github.com/user-attachments/assets/a4b841ff-2689-489a-8796-bf9b0e0e97bd" />

For Github at least, all you need is to just connect your account to claude, and it just works out of the box with cloud environments from there. 

For convex, my recommendation is to read up on Agent mode, but in short what you will need to do is to create a deployment for your agent, then create a deploy key for that deployment and add it to the environment variable as such: 
```bash
# Create a new dev deployment and select it, it fills the name with your team name+project slug and expires it in 5 days
npx convex deployment create --type dev --select \
  team-slug:project-slug:dev/$USER/$(basename "$PWD") \
  --expiration "in 5 days"

# Mint a deploy key scoped only to this deployment and save it as
# CONVEX_DEPLOY_KEY in .env.local. => save that in the environment variables on the cloud environment
npx convex deployment token create agent-token --save-env

# Push code once.
npx convex dev --once
```
And copy that token into the cloud environment variable, Take a look at the custom permissions you can add in the dashboard 
<img width="762" height="850" alt="Convex dashboard's Create Deploy Key dialog, with permissions to pick for deployments, environment variables, data, functions, monitoring, usage, integrations and backups" src="https://gist.github.com/user-attachments/assets/d01c7130-12f3-4ae0-b8a3-74a3ed4f7e86" />

### Cloudflare setup 
In my experience minimal permissions is fine for your agents on cloudflare (come after me), but if you care about that, in the network access tab add the `api.cloudflare.com`, and in the cloudflare dashboard, you can create an API token with these permissions, and set it inside the Bearer token: 
- Under account, add these permissions, all set to **read**: 
  - Workers CI 
  - Workers Scripts 
  - Workers Observability 
  - Access: Apps and Policies 
  - Account Settings 
- Set **Account Resources** to your account only, Add no zone permissions.
- Recommended to set an end date 
- Save that token in 1Password 

And Then, I also would recommend setting up a cloudflare worker at this point and adding convex deploy keys to it, and from there save the `CONVEX_DEPLOY_KEY` to your preview and production environments, please note that the `CUSTOM_CONVEX_URL` (or `VITE_CONVEX_URL` if you leave out `--cmd-url-env-var-name`) will automatically be set through the permissions above. Make sure to toggle the secret on that variable or use cloudflare's secret store to keep it secured under build variables.
and use these commands for build and deploy 
```bash
# Build, to customize the url name, you can do it without
pnpx convex deploy --cmd-url-env-var-name CUSTOM_CONVEX_URL --cmd 'pnpm run build'

# deploy
pnpx wrangler deploy
```

<img width="897" height="352" alt="Cloudflare Worker settings with CONVEX_DEPLOY_KEY saved as an encrypted secret under Variables and secrets" src="https://gist.github.com/user-attachments/assets/20eadb9c-0600-4682-aa5f-050960f382c5" />


You only will need to add these once in cloudflare, and rotate them whenever you need. 

From here, you and your agent are all set! Though I would recommend adding your own custom CI/CD for double verification. 

### Caveats I found with this set up
- Cloud environments are generally slower, at least the ones don't run on my own VPS. which can be super frustrating. 
- I have noticed that the limits run out faster in cloud than a local setup, yet I have no way of confirming it. 
- This setup could work better for short lived sessions, and use cases with triggers like reproducing a bug, or using the scheduled functions in claude. 

Now, Things I found helpful while working locally: 

## How I use 1password on my local setup 
I usually use 1password environments when I'm locally developing and don't want a .env file loose on my computer using either the CLI,  or the 1password agent plugin. Main reason would be because I hated how agents just spit my secrets and then just say "oops I wasn't supposed to do that!".

How it works, is you have to download the 1password app, connect the CLI, and then import your .env file once to 1password environment, then you can mount it to the destination you want and just work with it!

Find more information here -> https://www.1password.dev/environments/local-env-file

## (optional) How I use Capy

I started using capy a couple of days ago, Capy is a mix of code rabbit and claude code together, Main use case (for me) is to review code, but you can use it to start projects as well, You can run automations similar to how scheduled functions work in this context.
It has its own secrets manager and you can run Parallel environments on it, i'm probably not using it to its full extent, but I mainly use it for PR reviews and quick fixes.

They market themselves as "Agent swarms for teams", which is pretty neat I would say I wouldn't want to compare them to claude code, but in general they seem to be better in terms of what you get. I had the hype when I discovered cloud Capy and wanted to merge in everything all at once.

I find Capy better if you care about using multiple models, and for the cloud providers. 

## Funzies
Convex and cloudflare have a bunch of tooling/skills for AI, in my opinion they may be enough for you but [Agent Mode](https://docs.convex.dev/cli/agent-mode) and [Agent plugins](https://docs.convex.dev/ai/convex-plugins) are enough to generate good decent code. If you care about adding more skills and making your codebase more pretty looking I made a few skills for myself that I think are pretty good:
- Code organization skill: Inspired by [Ian's code organization pattern](https://github.com/ianmacartney/code-organization-pattern) you can find them here: [the gist](https://gist.github.com/saranatour1/316e74b7e92a274f0d4a578cd2e78f75)

And [Pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan is not that bad too! Do these things to your liking, not mine.

### Key Takeaways 
- Don't buy multiple software subscriptions to do the same thing, get just one and figure out if that's what you need. 
- My setup doesn't have to work with yours, this is what I got comfortable with over the weeks. 
- AI got too good at convex that you might not need skills anymore, but I recommend reading the docs yourself to keep learning about anything new.


## References

- Network access: [reference](https://code.claude.com/docs/en/cloud-environments#access-levels)
- Agent mode: [reference](https://docs.convex.dev/cli/agent-mode)
- CLI reference: https://docs.convex.dev/cli/overview 




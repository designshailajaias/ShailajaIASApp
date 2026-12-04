# 📖 Shailaja IAS — UI Design Kit for Claude

Welcome! This kit allows you to explore, prototype, and redesign any screen of the **Shailaja IAS** platform using **Claude** (claude.ai) with zero programming, command-line tools, or local server setups.

Claude will generate live interactive previews directly inside your chat window via **Claude Artifacts**.

---

## 🚀 Quick Start (In 3 Easy Steps)

### Step 1: Create a Project in Claude
1. Open [Claude.ai](https://claude.ai) (Pro or Team account recommended).
2. Click **Projects** in the left sidebar and select **Create Project**.
3. Name it: `Shailaja IAS UI Redesign`.

### Step 2: Upload This Kit to Project Knowledge
In your new Project:
1. Click **Add Content** / **Upload Files** under Project Knowledge.
2. Select and upload the files from this folder:
   - `1-Design-Tokens/style.json`
   - `2-Interactive-HTML-Prototypes/` (all 4 `.html` files)
   - `3-Page-Components/` (all `.tsx` files)

### Step 3: Set Claude's Instructions
1. Open `CLAUDE_SYSTEM_PROMPT.md` in a text editor.
2. Copy the entire text.
3. Paste it into the **Project Instructions** box in Claude and click **Save**.

That's it! Claude now has the complete context of our design system, colors, fonts, and existing layouts.

---

## 💡 Example Prompts to Try with Claude

Once your Project is set up, you can start a chat and type prompts like:

- *"Show me an updated version of `Landing-Page-v1.html` with a more modern mentor showcase banner and larger stats counters."*
- *"Take `Mentorship-Cockpit-v2.html` and redesign the Daily Task card to have a clearer progress meter and study streak flame icon."*
- *"Redesign the Resources page accordion (`Resources-Page.tsx`) so that each UPSC subject has an accent badge and download counter."*
- *"Create a new mobile-responsive Test Review scorecard matching the Shailaja IAS navy and gold theme."*

Claude will generate an **interactive HTML artifact** on the right side of your screen. You can click on buttons, see hover states, test responsiveness, and tell Claude what to refine in plain English!

---

## 📦 What's Inside This Kit?

- **`1-Design-Tokens/`**:
  - `style.json` — Exact color codes (`#1E3A5F`, `#D97706`), typography, and card tokens.
  - `globals.css` — Core CSS styling rules and animation keys.
- **`2-Interactive-HTML-Prototypes/`**:
  - `Landing-Page-v1.html` — Homepage with Hero banners and module cards.
  - `Mentorship-Cockpit-v2.html` — Student study cockpit, 7-day strip, and roadmap.
  - `Mentor-Portal-v1.html` — Faculty evaluation desk, mentee roster, and live chat.
  - `Video-Course-Player.html` — Video lecture player with practice tabs.
- **`3-Page-Components/`**:
  - Production Next.js React code for each core page.
- **`4-Assets/`**:
  - Official logos (`symbol.png`, `name.png`).

---

## 🤝 Handing Off Your Final Designs

When you are happy with a screen redesign:
1. Ask Claude: *"Please provide the clean React / Tailwind component code for this design."*
2. Copy Claude's code output (or save the HTML file) and share it with your development team.
3. The developer will seamlessly drop your updated UI into the Next.js production codebase!

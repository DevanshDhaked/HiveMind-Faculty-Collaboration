# HiveMind

**Live demo:** https://hive-mind-faculty-collaboration.vercel.app/

HiveMind is a web portal that follows a college event from first draft to final archive. Event groups create events, archivers document them, and faculty read summaries and find colleagues who attended.

**This is a prototype.** It has no backend, database or real accounts:

- All events, faculty members, summaries and newsletters are made-up sample data.
- Logging in means picking a role. There are no passwords.
- Changes are kept in memory only. Refreshing the page brings back the sample data.
- The "AI" cleaning and summary steps are simulated, and meeting requests are not actually sent.
- Photos, videos, audio and documents are added as web links, not uploaded as files.

## Roles

| Role | What they can do |
|------|------------------|
| **Viewer** (no login) | Browse and filter events, open registration links, see galleries and summaries of past events |
| **Event Group** | Create, edit, publish and delete drafts; generate registration links; mark events as ended; add photos, videos, audio and notes; record which faculty attended |
| **Organiser** | See all upcoming and past events (view only) |
| **Faculty** | See who attended past events, view a colleague's profile, draft a meeting request, read and download event summaries, download the Event Book |
| **Archiver** | Set the upload window, add media, clean and validate content, generate a summary, finalize the archive, create newsletters |

The list of faculty who attended is shown on event pages to faculty only.

## Life of an event

1. **Draft**: created by an Event Group and hidden from the public.
2. **Upcoming**: published on the homepage with a registration link.
3. **Ended**: the Event Group adds content and attendance, and the Archiver works through the archive steps.
4. **Archived**: the Archiver has finalized it, and the summary is on the public event page.

## Summaries, newsletters and the Event Book

- **Summaries:** faculty can view an event's summaries by category (research, lab, event recap, media highlights, attendance, student impact) and copy them or download them as PDF or PNG. Not every event has every category.
- **Newsletters:** once an event is finalized, the archiver picks one of 8 templates, a blank one, or their own as JSON, edits the content beside a live preview, and publishes it to the Event Book. The numbers in the preview are placeholders.
- **Event Book:** faculty choose a date range and download the newsletters in it as one PDF, PNG, HTML or text file. The sample newsletters are dated August to November 2024, so pick a range that covers those months.

## Getting started

You need [Node.js](https://nodejs.org) 20.19 or later in the 20 series, or 22.12 or later.

```bash
git clone https://github.com/DevanshDhaked/HiveMind-Faculty-Collaboration.git
cd HiveMind-Faculty-Collaboration
npm install
npm run dev
```

Open http://localhost:5173, click **Login** and choose a role. To switch roles, log out and log in again.

"AI Innovation Summit 2024 - Demo Event" has the most sample content and is a good one to try as Archiver or Faculty.

See [GUIDE.md](./GUIDE.md) for step-by-step setup, troubleshooting and hosting.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the development server |
| `npm run build` | Type check and build into `dist/` |
| `npm run preview` | Serve the built version locally |
| `npm run lint` | Check the code with ESLint |

## Built with

React, TypeScript, Vite (rolldown-vite), Tailwind CSS and React Router, with html2canvas and jsPDF for downloads.

```
src/
  routes/       Pages: homepage, event details, login and a dashboard per role
  components/   Forms, galleries, pop-ups and other shared pieces
  context/      The chosen role and the shared event data
  data/         Sample data and types
  utils/        Event Book builder and download helpers
```

## Credits

Team project by TinkerLabs, IIIT Hyderabad. Originally built with [Drool3008](https://github.com/Drool3008) at github.com/Drool3008/Design-Thinking-.

Academic project for the Design Thinking course, Design Thinking TinkerLabs - 2025.

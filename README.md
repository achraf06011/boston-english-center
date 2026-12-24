# Boston English Center — Restaurant Complaints

A polished, responsive A2 English lesson built from the supplied seven-slide presentation.

## Live demo and source

- Live demo: [Boston English Center](https://boston-english-center-beryl.vercel.app/)
- GitHub repository: [achraf06011/boston-english-center](https://github.com/achraf06011/boston-english-center)

## Features

- Seven complete lesson slides
- Interactive neighbour-complaint matching
- Browser speech playback and synchronized dialogue transcript
- Seven-question comprehension activity
- Ten-card photo vocabulary review with prominent definitions and audio
- Three-group apology and resolution phrase explorer
- Interactive sentence construction
- Persistent progress with `localStorage`
- Desktop, tablet and mobile layouts
- Keyboard-friendly controls
- Boston logo in the lesson header and browser tab

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React

Educational content is in `src/data/lesson.ts`. UI components are in `src/App.tsx` and `src/components/`, with styles in `src/App.css` and `src/index.css`.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Vercel deployment

The repository includes `vercel.json` configured for Vite SPA routing.

1. Push the project to GitHub.
2. Import it into Vercel.
3. Build command: `npm run build`
4. Output directory: `dist`

## Media behavior

No original standalone video or audio assets were supplied. The application uses browser speech synthesis for dialogue, vocabulary, and phrase audio without invented media URLs. The dialogue scene uses two locally bundled Unsplash portraits and alternating speech bubbles; the bubbles continue to display each line when speech synthesis is unsupported.

The cover photograph and dialogue portraits are sourced from Unsplash. Each dialogue bubble identifies its speaker with a name and portrait, and **Show dialogue** opens the complete, playable transcript. The dialogue is not filmed or lip-synced: it uses browser English speech voices, with different voice/pitch settings for each role when available.

The supplied Boston logo is bundled as `public/boston.png` and used for both the lesson header and favicon.

Vocabulary images are bundled under `public/assets/vocabulary/`, so the app does not rely on third-party image requests at runtime. Four cards use images supplied for this project; the other vocabulary photos are from Unsplash under the [Unsplash License](https://unsplash.com/license).

| Vocabulary | Unsplash image source |
| --- | --- |
| Dish | [1657053460900-3a12f32b592f](https://images.unsplash.com/photo-1657053460900-3a12f32b592f) |
| Offer | [1544986581-efac024faf62](https://images.unsplash.com/photo-1544986581-efac024faf62) |
| Free drink | [1624948465027-6f9b51067557](https://images.unsplash.com/photo-1624948465027-6f9b51067557) |
| Bill | [1545941962-1b6654eb8072](https://images.unsplash.com/photo-1545941962-1b6654eb8072) |
| Remove from the bill | [1647427017067-8f33ccbae493](https://images.unsplash.com/photo-1647427017067-8f33ccbae493) |
| Make sure | [1577106263724-2c8e03bfe9cf](https://images.unsplash.com/photo-1577106263724-2c8e03bfe9cf) |

| Vocabulary | Supplied image |
| --- | --- |
| Undercooked | [undercooked.png](public/assets/vocabulary/undercooked.png) |
| Kitchen | [kitchen.png](public/assets/vocabulary/kitchen.png) |
| Chef | [chef.png](public/assets/vocabulary/chef.png) |
| Patience | [patience.png](public/assets/vocabulary/patience.png) |

| Dialogue role | Unsplash image source |
| --- | --- |
| Customer portrait | [1534528741775-53994a69daeb](https://images.unsplash.com/photo-1534528741775-53994a69daeb) |
| Waiter portrait | [1694346164070-5eddce829c58](https://images.unsplash.com/photo-1694346164070-5eddce829c58) |

## Stored progress

The app stores progress under `bec-common-complaints-progress-v1` in `localStorage`, including the current slide, completed slides, matching answers, quiz answers, sentence-builder answers, reviewed vocabulary, and elapsed time.

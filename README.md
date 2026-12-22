<div align="center">
  <img src="assets/images/icon.png" alt="VOID" width="84" height="84" />
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/wordmark-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/brand/wordmark-light.svg" />
    <img src="docs/brand/wordmark-dark.svg" alt="void" width="160" height="70" />
  </picture>
  <p>
    <strong>A little space to grow.</strong><br />
    A private, offline-first sanctuary for thoughts, habits, moods, and personal growth.
  </p>
  <p>
    <a href="https://void-grow.vercel.app/"><img src="https://img.shields.io/badge/Try_Web_Demo-A87645?style=for-the-badge&logoColor=FAF5EE" alt="Try Web Demo" /></a>
    &nbsp;
    <a href="https://void-grow.vercel.app/downloads/"><img src="https://img.shields.io/badge/Download_Android_APK-231D18?style=for-the-badge&logo=android&logoColor=EAD9C4" alt="Download Android APK" /></a>
    &nbsp;
    <a href="https://github.com/hazforu/void/releases"><img src="https://img.shields.io/badge/Releases-181310?style=for-the-badge&logo=github&logoColor=EAD9C4" alt="Releases" /></a>
  </p>
  <br />
  <img src="docs/brand/banner.png" alt="VOID app showcase — Let Go, Journal, Home, Grow, and Discover" width="100%" />
</div>

<br />

## Inside VOID

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/calendar.png" alt="Mood Calendar" width="210" />
      <br /><strong>Mood Calendar</strong><br />
      <sub>Monthly blooms with mood totals at a glance.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/path.png" alt="Your Path" width="210" />
      <br /><strong>Your Path</strong><br />
      <sub>Every day you show up, laid out step by step.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/fireflies.png" alt="Milestone Fireflies" width="210" />
      <br /><strong>Milestone Fireflies</strong><br />
      <sub>Collect milestones and release them to your garden.</sub>
    </td>
  </tr>
</table>

<br />

## Quick Save (Android) · `v1.1.0`

Save a thought from **any app** — WhatsApp, Instagram, browsers, or PDFs — without opening VOID or unlocking your vault.

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/quick-save-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/brand/quick-save-light.svg" />
    <img src="docs/brand/quick-save-dark.svg" alt="Quick Save flow" width="100%" />
  </picture>
</div>

- **Text selection** — Highlight text → **Save to Void** *(or inside `⋮`)*
- **Share sheet** — Tap **Share → Save to Void** for unselectable messages & links
- **Quick Settings tile** — Swipe down, edit tiles, and drag **Save to Void** into your panel to save copied clipboard text from anywhere
- **Move later inside VOID** — Open any note's menu inside **Quick Notes** to move it to **To-do**, **Journal**, or **Dream**

<br />

## Features

<table>
  <tr>
    <td width="50%">
      <strong>Home & Daily Rhythm</strong><br />
      <sub>Gentle check-ins, daily focus tasks and habits, mood blooms, a weekly strip, and a monthly calendar with mood counts.</sub>
    </td>
    <td width="50%">
      <strong>Journal, Dreams & Notes</strong><br />
      <sub>Rich-text writing with formatting, photos, folders, Quick Notes inbox, and Thought Dump for clearing your head quickly.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Tasks, Habits & Let Go</strong><br />
      <sub>Daily tasks with offline reminders, habit tracking, urge-resistance timers (<em>The Pause</em>), and a quiet <em>Let Go</em> space.</sub>
    </td>
    <td width="50%">
      <strong>Grow (Living Garden)</strong><br />
      <sub>Tasks fill the stream & pond, habits plant flowers, entries grow your tree & Diary, and streaks bring butterflies and fireflies.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Discover</strong><br />
      <sub>Calm, bite-sized reflections and perspectives on being human.</sub>
    </td>
    <td width="50%">
      <strong>Privacy First</strong><br />
      <sub>On-device storage with zero account required, optional device lock, and passphrase-encrypted local backup & restore.</sub>
    </td>
  </tr>
</table>

<br />

## Privacy

<p align="center"><em>Your thoughts belong to you.</em></p>

<table>
  <tr>
    <td align="center" width="33%">
      <strong>100% Local Storage</strong><br />
      <sub>Entries, moods, tasks, habits, and photos stay on your device.</sub>
    </td>
    <td align="center" width="33%">
      <strong>No Account Required</strong><br />
      <sub>No sign-up, no passwords, and no cloud sync. Just open and write.</sub>
    </td>
    <td align="center" width="33%">
      <strong>Encrypted Backups</strong><br />
      <sub>Optional device lock and passphrase-encrypted local backup & restore.</sub>
    </td>
  </tr>
</table>

- Android `allowBackup` is disabled so private entries aren’t silently uploaded to cloud backup services.
- Optional privacy-safe analytics (via PostHog) records anonymous usage counts (such as app opens, screens viewed, and device type) — never entry text or personal content — with `$geoip_disable` enabled. You can turn it off anytime in **Settings**.

<br />

## Tech Stack

<p>
  <img src="https://img.shields.io/badge/Expo-SDK_58-231D18?style=flat-square&labelColor=181310&logo=expo&logoColor=EAD9C4" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React_Native-0.88-231D18?style=flat-square&labelColor=181310&logo=react&logoColor=EAD9C4" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-231D18?style=flat-square&logo=typescript&logoColor=EAD9C4" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Expo_Router-231D18?style=flat-square&logo=expo&logoColor=EAD9C4" alt="Expo Router" />
  <img src="https://img.shields.io/badge/SQLite-Local-231D18?style=flat-square&labelColor=181310&logo=sqlite&logoColor=EAD9C4" alt="SQLite" />
  <img src="https://img.shields.io/badge/PostHog-Optional-231D18?style=flat-square&labelColor=181310&logo=posthog&logoColor=EAD9C4" alt="PostHog" />
  <img src="https://img.shields.io/badge/EAS_Build-231D18?style=flat-square&logo=expo&logoColor=EAD9C4" alt="EAS Build" />
  <img src="https://img.shields.io/badge/Vercel-231D18?style=flat-square&logo=vercel&logoColor=EAD9C4" alt="Vercel" />
</p>

- **Storage & Backup:** Local SQLite, key-value storage, JSZip & `@noble/ciphers` / `@noble/hashes`
- **UI & Motion:** React Native Reanimated, React Native SVG, Lucide Icons
- **Builds & Hosting:** EAS Cloud Build, GitHub Actions, GitHub Releases, Vercel

### Design & Assets

- **UI & Layouts:** Figma
- **Illustrations, Logos & Splash Design:** ibis Paint X, Canva
- **Additional Assets:** Canva, OpenAI

**Artwork:** VOID's visual style is built on the creator's own hand-drawn work. Many Discover illustrations were generated with AI from that style, and key pieces are being redrawn by hand over time.

<br />

## Changelog

- **v1.1.0** — Quick Save via text selection, Share sheet, and Quick Settings tile; minimal popup bar; in-app Move menu (`Quick Notes` → `To-do` / `Journal` / `Dream`); and mobile web APK download banner.
- **v1.0.0** — Initial public release: Home & Mood Calendar, Journal/Dreams/Notes, Tasks/Habits/Let Go, Grow living garden, Discover, device lock, and passphrase-encrypted local backups.

<br />

<details>
<summary><strong>Local Development</strong></summary>

<br />

```bash
npm install
npx expo start
```

**Environment Variables (Optional)**

Create a local `.env` file if you want analytics or an in-app updates link:

```env
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_POSTHOG_HOST=
EXPO_PUBLIC_DOWNLOADS_URL=https://void-grow.vercel.app/downloads/
```

All three are optional — without them, analytics and the native updates row stay safely inactive.

**Static Web Build**

```bash
npx expo export --platform web
```

Outputs the static app (plus the standalone `/downloads/` page from `public/downloads/`) into `dist/`.

</details>

<details>
<summary><strong>Releases & Installing on Android</strong></summary>

<br />

Android APKs are built with EAS Cloud Build and published automatically on version tags (`v*`) via `.github/workflows/release.yml`, including a SHA-256 checksum for each APK. Every published release appears automatically on the [Downloads page](https://void-grow.vercel.app/downloads/).

**Installing on Android**

Download the `.apk`, open it from your notifications or Files app, and allow installation from your browser if prompted. Updating to a newer version installs in place and keeps your local data intact.

**Cutting a new release**

1. Bump `expo.version` and `expo.android.versionCode` in `app.json`, commit, and push to `main`.
2. Tag and push:
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```

</details>

---

**Note:** VOID is a self-reflection tool, not medical advice or a substitute for professional care. If you're in crisis, contact local emergency services or a helpline.

<div align="center">
  <sub>Built by <strong>Mahmoodul Hassan</strong> (<a href="https://github.com/hazforu">@hazforu</a>)</sub>
</div>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/images/midwesthci-logo-dark.png">
  <img src="assets/images/midwesthci-logo-uiuc.png" alt="MidwestHCI" width="360">
</picture>

# Midwest SIGCHI Pod 

Interactive 3D community map for Human-Computer Interaction & Human-AI Collaboration researchers across the Midwest

**Live Map:** [midwesthci.github.io](https://midwesthci.github.io/)

[![Mission](https://img.shields.io/badge/Mission-13294B?style=for-the-badge)](#mission)
[![How to Join](https://img.shields.io/badge/How_to_Join-FF5F05?style=for-the-badge&labelColor=13294B)](#1-how-to-join-the-community-for-newcomers)
[![Edit Profiles](https://img.shields.io/badge/Edit_Profiles-13294B?style=for-the-badge)](#2-how-to-edit-existing-profiles--files)
[![Events](https://img.shields.io/badge/Events-FF5F05?style=for-the-badge&labelColor=13294B)](#3-how-to-pre-register-for-our-events)
[![Contact Us](https://img.shields.io/badge/Contact_Us-13294B?style=for-the-badge)](#4-how-to-contact-us)
[![Maintainers](https://img.shields.io/badge/Maintainers-0B1B33?style=for-the-badge)](#for-maintainers)

</div>

## Mission

<dl><dd>

> [!NOTE]
> MidwestHCI connects Human-Computer Interaction (HCI) and Human-AI Collaboration researchers, faculty, students, and practitioners across Chicago and Midwest universities. Our mission is to make regional HCI research visible, lower the barrier to cross-campus collaboration, and build an open, welcoming community where newcomers and established labs alike can discover peers, share ideas, and gather across the Midwest.

</dd></dl>

---

## 1. How to Join the Community (For Newcomers)

<dl><dd>

Adding yourself takes about a minute and requires no coding.

| Step | What to do |
| ---: | --- |
| **1** | Open the **[Live Map](https://midwesthci.github.io/)** and click **`+ Join Us`** in the top-right corner. |
| **2** | Fill in your profile: name, role/title, lab, Midwest university (or **`+ Other Midwest University`**), links, research themes, and a short bio. |
| **3** | Click **`Preview Locally`** to check your pin, then **`Submit via GitHub`** to open a pre-filled join-request issue. |
| **4** | Submit the issue. After an organizer adds the **`approved`** label, a GitHub Action publishes your profile to [`community.json`](community.json) and the live map. |

Prefer to skip the website form? Open a **[Join Request Issue](https://github.com/MidwestHCI/MidwestHCI.github.io/issues/new?template=join-midwesthci.yml)** directly.

> [!TIP]
> **Photo uploads:** use a direct `https://` image URL, drag-and-drop a photo into the GitHub issue so GitHub hosts it, or leave the field blank for an automatic monogram.

</dd></dl>

---

## 2. How to Edit Existing Profiles & Files

<dl><dd>

### Option 1: Edit `community.json` via Pull Request

<dl><dd>

Community member profiles live in [`community.json`](community.json).

1. Open [`community.json`](community.json) and click the **Edit (pencil)** icon to fork and edit in your browser (or clone the repo locally).
2. Find your entry in the `"researchers"` array and update the fields you need (`role`, `lab`, `themes`, `bio`, `links`, or `avatarUrl`).
   - **Keep your `"id"` unchanged** so the update replaces your existing profile instead of creating a duplicate.
   - Use a direct `https://` image URL for `avatarUrl`, or `""` for the default monogram.
   - Keep the file valid JSON (no trailing commas).
3. Open a **Pull Request** against `main` with a short description of the change. After merge, the live site updates within a couple of minutes.

<details>
<summary>Example <code>community.json</code> entry</summary>

```json
{
  "id": "member-maya-chen",
  "name": "Maya Chen",
  "role": "Assistant Professor of Computer Science",
  "universityId": "uiuc",
  "lab": "Human-AI Systems Lab",
  "themes": ["human-ai", "trust-alignment"],
  "bio": "Designs interactive systems that help people collaborate with AI.",
  "links": {
    "website": "https://example.edu/~mchen",
    "scholar": "https://scholar.google.com/citations?user=EXAMPLE",
    "linkedin": "https://www.linkedin.com/in/example",
    "x": "https://x.com/example"
  },
  "avatarUrl": "https://example.edu/images/maya-chen.jpg",
  "isSample": false,
  "isOrganizer": false
}
```

</details>

</dd></dl>

### Option 2: Request an Edit via GitHub Issue

<dl><dd>

If you prefer not to edit JSON—or your profile is a built-in organizer entry not listed in `community.json`—open a **[new GitHub Issue](https://github.com/MidwestHCI/MidwestHCI.github.io/issues/new)** with your name and the updated details (photo URL, role, lab, or links). An organizer will apply the change for you.

</dd></dl>

</dd></dl>

---

## 3. How to Pre-Register for Our Events

<dl><dd>

Upcoming MidwestHCI events are featured in the top bar of [midwesthci.github.io](https://midwesthci.github.io/), where you can view schedules and submit pre-registration forms.

### Example: Our First SIGCHI Pod Event

<dl><dd>

| Step | What to do |
| ---: | --- |
| **1** | Open [midwesthci.github.io](https://midwesthci.github.io/) and click **`Our first CHI Pod!`** in the top bar. |
| **2** | Review the event schedule and click **`Register the event`**. |
| **3** | Fill in your name, email, affiliation, and role, then click **`Submit pre-registration`**. |

> [!IMPORTANT]
> This is a **pre-registration** form. Seats are limited, so submitting does not guarantee a seat. Organizers will follow up by email to confirm attendance.

<img src="docs/chi-pod-preregister.png" alt="Pre-Register for Our first CHI Pod form" width="340">

</dd></dl>

</dd></dl>

---

## 4. How to Contact Us

<dl><dd>

| Step | What to do |
| ---: | --- |
| **1** | Open [midwesthci.github.io](https://midwesthci.github.io/) and click the **`Contact MidwestHCI`** button in the bottom-left corner. |
| **2** | Select a topic, enter your name, email (optional or for a reply), and message, then click **`Send`**. |

<img src="docs/contact-midwesthci.png" alt="Contact MidwestHCI form" width="340">

</dd></dl>

---

## For Maintainers

<dl><dd>

| Path | Purpose |
| --- | --- |
| [`community.json`](community.json) | Live directory of approved community members |
| [`.github/workflows/approve-member.yml`](.github/workflows/approve-member.yml) | Publishes a join request when the `approved` label is added |
| [`index.html`](index.html) & [`assets/`](assets/) | Site shell and built front-end assets (update via PR to `main`) |
| [`assets/images/`](assets/images/) | Brand logos used by the live site and README |
| [`assets/widgets/`](assets/widgets/) | Contact and CHI Pod registration widgets |

</dd></dl>

---

## License

<dl><dd>

Copyright (c) 2026 MidwestHCI. Licensed under the [MIT License](LICENSE).

</dd></dl>

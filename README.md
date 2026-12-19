# MidwestHCI

**Live Map:** [midwesthci.github.io](https://midwesthci.github.io/)

## Mission

MidwestHCI connects Human-Computer Interaction (HCI) and Human-AI Collaboration researchers, faculty, students, and practitioners across Chicago and Midwest universities. Our mission is to make regional HCI research visible, lower the barrier to cross-campus collaboration, and build an open, welcoming community where newcomers and established labs alike can discover peers, share ideas, and gather across the Midwest.

---

## How to Join the Map (For Newcomers)

Adding yourself to the MidwestHCI 3D community map takes about a minute and requires no coding:

1. **Open [midwesthci.github.io](https://midwesthci.github.io/)** and click **`+ Join Us`** in the top-right corner.
2. **Fill in your profile:**
   - **Name, Role/Title, and Lab**
   - **University:** Pick your Midwest campus, or choose **`+ Other Midwest University`** to pin a new campus.
   - **Links:** Add your personal or lab website, plus optional Google Scholar and social links.
   - **Photo:** Paste a direct public image URL (for example, from your university profile or GitHub), or leave it blank for an automatic monogram. If you upload a local photo, you can drag and drop it into the GitHub issue in the next step so GitHub hosts it permanently.
   - **Research Focus Areas:** Select existing themes or add new ones.
3. **Preview & Submit:**
   - Click **`Preview Locally`** to see how your pin looks in your browser first.
   - Click **`Submit via GitHub`** to open a pre-filled GitHub issue (`join-request`) in this repository with your profile JSON.
4. **Submit the issue on GitHub.**
   - Once an organizer reviews your submission and adds the **`approved`** label, a GitHub Action automatically adds your profile to `community.json` and publishes it to the live map.

Prefer to submit directly on GitHub? Open a [Join Request Issue](https://github.com/MidwestHCI/MidwestHCI.github.io/issues/new?template=join-midwesthci.yml).

---

## How to Edit Existing Profiles & Files

### Option 1: Edit `community.json` via Pull Request (fastest for profile updates)
Community member profiles live in [`community.json`](community.json).

1. Open [`community.json`](community.json) in this repository and click the **Edit (pencil)** icon to fork and edit in your browser (or clone the repo locally).
2. Find your entry in the `"researchers"` array and update the fields you want to change (`role`, `lab`, `themes`, `bio`, `links`, or `avatarUrl`).
   - **Keep your `"id"` unchanged** so your profile updates in place rather than creating a duplicate.
   - Use a direct `https://` image URL for `avatarUrl`, or `""` for the default monogram.
   - Make sure the file remains valid JSON (no trailing commas).
3. Open a **Pull Request** against `main` with a short description of what changed. Once an organizer merges it, the live site updates within a couple of minutes.

### Option 2: Request an Edit via GitHub Issue (no Git required)
If you prefer not to edit JSON directly—or if your profile is a built-in organizer entry not listed in `community.json`—open a [new GitHub Issue](https://github.com/MidwestHCI/MidwestHCI.github.io/issues/new) noting your name and the updated details (new photo URL, role, lab, or links), and an organizer will update it for you.

### Editing Other Site Files (For Maintainers)
- `community.json` is the live directory of approved community members.
- `.github/workflows/approve-member.yml` handles automatic publishing when a `join-request` issue receives the `approved` label.
- Site code and built assets (`index.html`, `assets/`) should be updated through pull requests against `main` so changes are reviewed before going live on GitHub Pages.

# Excel & Google Sheet Input Formats — Knowledge Base

> Permanent specification of every spreadsheet input format accepted by **Shailaja IAS** (`apps/api` & `apps/client`). Saved from the Apps Script handover brief, the 3 sample workbooks in `assets/`, and the backend Excel parsers so you do not need to re-attach sample spreadsheets for reference.

---

## Module-to-Format Matrix

| Portal Module | Input Format Used | Admin Uploader / API | Sample File in `assets/` |
| :--- | :--- | :--- | :--- |
| **Video Courses** (Foundation, Revision, Marathons, Essay) | Study Mode Workbook (`book_type: textbook`) | `/admin/study-books` → `POST /api/study-books/import` | `Sample_Book_GS3_Internal_Security_LWE.xlsx` |
| **Current Affairs Magazines & CA Videos (Prelims)** | Study Mode Workbook (`book_type: ca_prelims`) | `/admin/study-books` → `POST /api/study-books/import` | `Sample_CA_Prelims_2026-09.xlsx` |
| **Current Affairs Magazines & CA Videos (Mains)** | Study Mode Workbook (`book_type: ca_mains`) | `/admin/study-books` → `POST /api/study-books/import` | `Sample_CA_Mains_2026-09.xlsx` |
| **Free Resources — Standard Books, Class Notes, Solved PYQs** | Study Mode Workbook (`book_type: textbook`) | `/admin/study-books` → `POST /api/study-books/import` | `Sample_Book_GS3_Internal_Security_LWE.xlsx` |
| **Free Resources — Toppers’ Copies** *(Exception)* | Direct **PDF upload** (not Study Mode Excel) | `/admin/resources` → `POST /api/resources/items` | — |
| **Daily Prelims Current Affairs** | Daily Prelims Sheet (`A–K`, per-date articles) | `/admin/articles/import` → `article-excel.service.ts` | — |
| **Daily Mains Current Affairs** | Daily Mains Sheet (`A–U`, per-date Q&A issues) | `/admin/articles/import-mains` → `mains-excel.service.ts` | — |
| **Daily Quiz & Prelims Test Series MCQs** | Flat 8-column MCQ Sheet | `/admin/quizzes/import` → `excel.service.ts` | — |

---

## 1. Unified Study Mode Workbook Format (`study-workbook.service.ts`)

Used for **Video Courses**, **CA Magazines & CA Videos**, and **Resources (Books, Notes, PYQs)**.

### Core Contracts
- **Tab & column names are fixed** (`README` tab is ignored automatically on import).
- **Permanent desk IDs:** `book_id`, `chapter_id`, `subchapter_id`, `topic_id`, `block_id`, `question_id`, and `media_id` are permanent across edits. Re-importing updates records by ID; removed IDs within the uploaded scope are **soft-deleted (`isDeleted: true`)**, never purged.
- **Draft → Preview → Publish:** `POST /api/study-books/import` always writes to `stage: "draft"`. Students only see `stage: "published"` after pressing **Publish** (`POST /api/study-books/:bookId/publish`).
- **Ink & Notes Anchoring (`block_id` + `version`):**
  - Student highlights, inline notes, text boxes, and SVG pen ink anchor to `block_id` inside `StudyParentAnnotation` keyed by `(userId, parentId)`.
  - Incrementing `version` on an edited block displays an **`Updated`** badge to students whose saved annotation recorded an earlier `blockVersion`.
  - For `ca_prelims`, `parent_id` is `topic_id`, so a student's annotations sync automatically across Monthly Magazines and Yearly Compilations that place the same `topic_id`.
- **Media Resolution:** Images/maps/thumbnails/pages listed in `Media` are copied during import to S3 or `/uploads/study-media/` either from an uploaded `.zip` (`mediaZip`) matching `file_name` / `media_id`, or fetched from a publicly shared Google Drive `drive_file_id`.
- **CMS Placement Metadata (Admin Form / `PUT /api/study-books/:bookId`):** `moduleType` (`course` | `ca_magazine` | `resource`), `category`, `gsPaper`, `subject`, `iconKey`, `subtitle`, `uploadScope` (`book` | `chapter`).

---

### 1A. `Book` Tab (All 3 Study Mode `book_type`s)

| Column | Required | Allowed / Format | Example |
| :--- | :---: | :--- | :--- |
| `book_id` | Yes | Permanent book ID | `GS3-IS`, `CAP-2026-09`, `CAM-2026-09` |
| `book_type` | Yes | `textbook` \| `ca_prelims` \| `ca_mains` | `textbook` |
| `title` | Yes | Book / Magazine / Course title | `GS3 Internal Security` |
| `edition` | No | Edition / Year label | `2026` |
| `language` | No | Language code (`en` default) | `en` |
| `status` | No | Desk status (`draft` / `ready` / `final`) | `draft` |

---

### 1B. `Chapters` Tab (All 3 `book_type`s)

| Column | Required | Format / Purpose | Example |
| :--- | :---: | :--- | :--- |
| `chapter_id` | Yes | Permanent chapter ID | `GS3-IS-C03` |
| `book_id` | Yes | Must match a `book_id` in `Book` | `GS3-IS` |
| `order` | Yes | Integer sort order | `3` |
| `title` | Yes | Chapter or Subject heading | `Left Wing Extremism` |
| `youtube_url` | No | Single YouTube URL for the chapter (omit for print/reading-only) | `https://youtu.be/...` |
| `video_duration` | No | `mm:ss` or `h:mm:ss` (or blank) | `48:00` |

---

### 1C. Layout-Specific Unit Tabs

#### Option 1 — `textbook` (`Subchapters` tab)
| Column | Required | Format | Example |
| :--- | :---: | :--- | :--- |
| `subchapter_id` | Yes | Permanent ID (`parent_id` for blocks/practice) | `GS3-IS-C03-S1` |
| `chapter_id` | Yes | Parent `chapter_id` | `GS3-IS-C03` |
| `order` | Yes | Integer sort order | `1` |
| `title` | Yes | Subchapter title | `3.1 Origins: the Naxalbari uprising` |
| `video_start` | No | Timestamp `mm:ss` or `h:mm:ss` | `00:00` |

#### Option 2 — `ca_mains` (`Subchapters` tab)
Same columns as `textbook`, plus 3 Mains-specific columns (each row = 1 Mains question/issue, collapsed by default inside notes):

| Extra Column | Purpose | Example |
| :--- | :--- | :--- |
| `question` | Full UPSC-style Mains question text | `Examine the constitutional provisions on delimitation... (250 words)` |
| `gs_paper` | GS Paper label (`GS1`–`GS4`, `Essay`) | `GS2` |
| `tags` | Semicolon-separated tags | `Polity; Federalism; Elections` |

#### Option 3 — `ca_prelims` (`Topics` + `Placements` tabs)
Topics are written once and placed into one or multiple chapters/books (e.g. Monthly Magazine + Yearly Subject Compilation).

**`Topics` tab:**
| Column | Required | Purpose / Format | Example |
| :--- | :---: | :--- | :--- |
| `topic_id` | Yes | Permanent topic ID (`parent_id` for blocks/practice) | `CA-2026-09-POL-T01` |
| `month` | No | `YYYY-MM` | `2026-09` |
| `subject` | No | Subject name | `Polity & Governance` |
| `category` | No | Topic sub-category | `Polity & Governance` |
| `title` | Yes | Topic title | `National Dam Safety Authority (NDSA)` |
| `source` | No | Source publication short name | `TH` |
| `source_url` | No | Source article URL | `https://...` |
| `in_news` | No | 1–2 sentence news context (`IN NEWS` strip) | `National body seeks timebound action...` |
| `pyq_score` | No | Integer `0–5` (PYQ relevance stars) | `3` |
| `thumbnail_media_id` | No | References `Media.media_id` | `TH-POL-T01` |
| `status` | No | `final` / `draft` | `final` |

**`Placements` tab:**
| Column | Required | Purpose | Example |
| :--- | :---: | :--- | :--- |
| `book_id` | Yes | Target `Book.book_id` | `CAP-2026-09` |
| `chapter_id` | Yes | Target `Chapters.chapter_id` inside that book | `CAP-2026-09-POL` |
| `order` | Yes | Display order within that chapter | `1` |
| `topic_id` | Yes | Existing `Topics.topic_id` | `CA-2026-09-POL-T01` |
| `video_start` | No | Start timestamp inside that chapter's video | `00:00` |

---

### 1D. `Blocks` Tab (All 3 `book_type`s)

| Column | Required | Details / Allowed Values |
| :--- | :---: | :--- |
| `block_id` | Yes | Permanent block ID (student annotations anchor here) |
| `parent_id` | Yes | `subchapter_id` (`textbook` / `ca_mains`) or `topic_id` (`ca_prelims`) |
| `order` | Yes | Integer sort order within parent |
| `type` | Yes | `heading` \| `paragraph` \| `bullet` \| `sub_bullet` \| `box` \| `table` \| `image` \| `map` \| `page` |
| `text` | Cond. | Inline Markdown supporting `**bold**` and `*italic*`. `table` holds Markdown pipe rows (`\| a \| b \|`). |
| `media_id` | Cond. | Required for `image`, `map`, `page` blocks (`Media.media_id`) |
| `caption` | No | Title for `box` blocks; caption under `image`/`map`/`page` |
| `video_start` | No | Optional `mm:ss` timestamp jump shown inline on `heading` blocks (used heavily in `ca_mains`) |
| `version` | No | Integer version (`1` default). Bump on text revision to show `Updated` badge |
| `updated_on` | No | `YYYY-MM-DD` date string shown in tooltip on `Updated` badge |

---

### 1E. `Practice` Tab (All 3 `book_type`s)

| Column | Required | Details |
| :--- | :---: | :--- |
| `question_id` | Yes | Permanent question ID |
| `parent_id` | Yes | `subchapter_id` or `topic_id` |
| `kind` | Yes | `mcq` \| `pyq` \| `mains` \| `flashcard` |
| `year` | No | Exam year for PYQs (e.g. `2024`) |
| `question` | Yes | Question stem / flashcard prompt / Mains question |
| `statements` | No | Line-break separated statements for UPSC `"Consider the following statements:"` questions |
| `option_a`..`option_d` | Cond. | Options for `mcq` (and MCQ-style `pyq`) |
| `answer` | No | Correct option letter `a`–`d` for MCQs; answer outline / back text for `mains`/`flashcard`/`pyq` |
| `explanation` | No | Explanation or Mains approach (`| Title: ...` outline lines) |
| `show_in_notes` | No | `yes` = also renders inside the notes canvas as the gold-accented PYQ callout box |

---

### 1F. `Media` Tab (All 3 `book_type`s)

| Column | Required | Details |
| :--- | :---: | :--- |
| `media_id` | Yes | Permanent media ID (`M-LWE-01`, `TH-POL-T01`, etc.) |
| `file_name` | Yes | Asset filename inside optional media `.zip` |
| `drive_file_id` | No | Google Drive file ID (when publicly shared, CMS downloads and mirrors to S3 / `/uploads/study-media/`) |
| `kind` | Yes | `image` \| `thumbnail` \| `map` \| `page` |
| `alt_text` | No | Accessibility alt description |

---

## 2. Legacy Single-Chapter Study Sheet Format (`study-sheet.service.ts`)

Supported on individual `CourseNode` lessons (`/admin/courses/[id]`):
- Optional tabs accepted: `Chapters` (sections), `Blocks`, `MCQs`, `Mains`, `Summary` (bullet revision points), `Recall` (`[[answer]]` fill-in-the-blank sentences), `PYQs`, `Cards` (flashcards), `Media` (`title`, `kickEn`, `kickHi`, `introEn`, `introHi`, `videoUrl`, `duration`), with optional Hindi (`_hi`) columns.
- *(Gap note: `Summary` and `Recall` tabs are not present in the newer multi-tab Study Mode workbooks above.)*

---

## 3. Standalone Daily Current Affairs & Quiz Excel Formats

These modules are grouped by **calendar date (`YYYY-MM-DD`)** or **quiz/test paper**, separate from Study Mode monthly/course workbooks:

### 3A. Daily Prelims Articles (`article-excel.service.ts`)
0-indexed positional columns `A`–`K` (row 1 = header):
`A: S.No` | `B: Date` (`YYYY-MM-DD` or `DD/MM/YYYY` or Excel serial) | `C: Subject` | `D: Title` | `E: In News` | `F: Content` (supports `<li level="0/1">` nested bullets) | `G: Source Link` (`HYPERLINK` formula or URL) | `H: External Image URL` | `I: Image ID` (Drive ID) | `J: Tags` (comma-separated) | `K: Additional Info`.

### 3B. Daily Mains Articles (`mains-excel.service.ts`)
Positional columns `A`–`U` (plus optional `V`–`W`):
`A: Date` | `B: Title` | `C: Subject` | `D: Tags` | `E: Source` | `F: Practice` | `G: Value Additions` | `H: Context` | `I–T: Q1/A1` .. `Q6/A6` | `U: Image` | `V: Practice Model Answer` *(optional)* | `W: Video URL` *(optional)*.

### 3C. Standalone Quizzes & Prelims Test Series (`excel.service.ts`)
Positional columns `A`–`H`:
`Question` | `Option A` | `Option B` | `Option C` | `Option D` | `Correct Answer` (`A` / `B` / `C` / `D`) | `Explanation` | `Subject` *(optional)*.

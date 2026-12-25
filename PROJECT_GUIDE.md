# ResuMind AI — Project Guide

This document describes the project as it currently exists in the repository. It is intended as context for another AI assistant or developer. Where the UI, API helper, and server implementation disagree, the discrepancy is called out explicitly.

## 1. Product overview

ResuMind AI is a resume builder built with Next.js App Router. A user can create an account, create multiple resume documents, fill them through a five-step editor, use Google Gemini for writing suggestions, inspect a print-friendly preview, and print that preview to PDF using the browser.

The main technologies are:

- Next.js 16 App Router, React 19, and TypeScript
- MongoDB through Mongoose
- JWT authentication stored in an HTTP-only cookie named `token`
- Google Gemini through `@google/genai`
- Axios for browser-to-route-handler requests
- React Hook Form for structured editor forms
- Tailwind CSS and Lucide icons for the interface

## 2. Main user journey

1. The visitor lands on `/`, the marketing page, and can go to login, registration, or the resume dashboard.
2. A visitor registers at `/auth/register` or logs in at `/auth/login`. The server sets an HTTP-only JWT cookie.
3. At `/resume`, the dashboard checks the current session. A signed-in user can create a resume, open one, preview it, use AI tools, or delete it.
4. Creating a resume makes an empty MongoDB resume document and opens `/resume/{resumeId}`.
5. The builder saves each section to the resume through `PATCH /api/resumes/{resumeId}`.
6. The user can visit `/resume/{resumeId}/ai-tools` for summary generation, content improvement, and ATS analysis.
7. `/resume/{resumeId}/preview` reads the saved resume and renders a print-oriented A4 page. “Download PDF” calls `window.print()`; the browser supplies the PDF save/print flow.

## 3. Pages and route behavior

| URL | Page | What it does |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Public landing page with product features, workflow overview, links to sign-in and dashboard, and `Hero3DStage`. |
| `/auth/register` | `src/app/auth/register/page.tsx` | Registration form. Calls `registerApi`; on success the server cookie is set and the UI navigates into the app. |
| `/auth/login` | `src/app/auth/login/page.tsx` | Login form. Calls `loginApi`; on success the server cookie is set and the UI navigates into the app. |
| `/resume` | `src/app/resume/page.tsx` | Dashboard. Shows public/guest state when signed out; signed-in state loads and lists the current user’s resumes, provides create and delete controls. |
| `/resume/{resumeId}` | `src/app/resume/[resumeId]/page.tsx` | Five-step resume editor: personal info, education, skills, projects, and work experience. |
| `/resume/{resumeId}/personal-info` | `src/app/resume/[resumeId]/personal-info/page.tsx` | Compatibility route that redirects to `/resume/{resumeId}`. Personal info is step one in the main editor. |
| `/resume/{resumeId}/preview` | `src/app/resume/[resumeId]/preview/page.tsx` | Loads one resume and shows its sections in a print-friendly document. The download button invokes browser printing. |
| `/resume/{resumeId}/ai-tools` | `src/app/resume/[resumeId]/ai-tools/page.tsx` | Loads resume fields and offers summary generation, text improvement, and ATS scan. Generated content is initially shown as a suggestion; summary has an explicit apply/save action. |

`src/app/resume/[resumeId]/layout.tsx` checks for a valid token through `getCurrentUser()` and redirects to `/auth/login` if that throws. `src/proxy.ts` also redirects unauthenticated requests under `/resume/{resumeId}/...` and redirects authenticated visitors away from login/register. `/resume` itself is intentionally left public by the proxy.

## 4. Resume editor sections

All editor steps read the resume using `GET /api/resumes/{resumeId}` and save changed fields with `PATCH /api/resumes/{resumeId}`.

1. **Personal information** (`PersonalInfoStep.tsx`): `fullname`, `email`, `mobile`, `location`, `linkedIn`, `github`, and `portfolio`. Saves as `{ personalInfo: values }`.
2. **Education** (`EducationStep.tsx`): allows multiple records with `institute`, `degree`, `startDate`, and `endDate`. Saves as `{ education: [...] }`.
3. **Skills** (`SkillSteps.tsx`): manual skill tags and Gemini-generated suggestions. Saves as `{ skills: string[] }`.
4. **Projects** (`ProjectSetup.tsx`): allows multiple projects with `title`, `techStack`, `description`, `githubUrl`, and `liveUrl`. The UI accepts `techStack` as comma-separated text and converts it to a string array before saving.
5. **Work experience** (`Experience.tsx`): allows multiple records with `company`, `position`, `startDate`, `endDate`, and `description`. It has an AI description button and saves as `{ workExperience: [...] }`. On final submit it navigates to the preview.

The step navigation is held in client state on the builder page. Resume content itself is persisted server-side, so moving between pages reloads it from the API.

## 5. API conventions

Most handlers respond with JSON shaped like `{ success, message, data? }`, based on `src/types/api.types.ts`. The create-resume handler has a slightly different response shape and does not set `success` on success. AI text values are returned in `data` under endpoint-specific property names.

### Authentication endpoints

#### `POST /api/auth/register`

Expected JSON body:

```json
{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "...", "mobile": "1234567890" }
```

`name`, `email`, and `password` are checked by the handler; `mobile` is destructured and passed to the model but is not required by the handler. The password is hashed in the User model’s `pre('save')` hook. A successful request returns HTTP 201 with `{ success: true, message, data: { user: { _id, name, email } } }` and sets the `token` HTTP-only cookie for one hour. Missing required values return 400; duplicate email returns 409; other failures return 500.

The registration page’s helper type currently omits `mobile`, even though the server accepts and persists it.

#### `POST /api/auth/login`

Expected JSON body: `{ "email": "ada@example.com", "password": "..." }`.

Missing values return 400. Unknown email or wrong password returns 401 with an invalid-credentials message. Success returns HTTP 201 with `{ success: true, message, data: { user: { _id, name, email } } }` and sets the same one-hour HTTP-only cookie.

#### `GET /api/auth/me`

Reads and verifies the cookie, then loads `_id`, `name`, and `email` from MongoDB. It returns HTTP 200 in either case:

```json
{ "success": true, "data": { "authenticated": true, "user": { "_id": "...", "name": "...", "email": "..." } } }
```

If there is no valid session or user, it returns `{ success: false, data: { authenticated: false, user: null } }` with status 200.

#### `POST /api/auth/logout`

Clears the `token` cookie and returns HTTP 200 with `{ success: true, message: "Logged out successfully" }`.

### Resume endpoints

#### `GET /api/resumes`

Requires a valid cookie via `getCurrentUser()`. Finds resumes whose `user_id` matches the token’s user ID. Success is HTTP 200 with `{ success: true, message, data: { resumes: [...] } }`. The handler’s `if (!resumes)` check does not treat an empty array as missing, so a user with no resumes gets HTTP 200 and an empty list. Exceptions currently return HTTP 500.

#### `POST /api/resumes/create`

Requires a valid cookie. The current handler does not read a request body; it creates a blank resume associated with the current user, with empty title/summary, empty personal information, and empty arrays for education, experience, projects, certifications, and skills. Success returns HTTP 201 with `{ message: "Resume created successfully", data: newResume }`. Failure returns HTTP 500.

The dashboard asks the user for `title`, `jobTitle`, and `experienceLevel` before making this call, but the client helper posts those values while this route ignores the body and creates a blank document. The handler/model currently do not declare `jobTitle` or `experienceLevel` as resume fields.

#### `GET /api/resumes/{resumeId}`

Requires a valid cookie and returns `{ success: true, message, data: resume }` with HTTP 200, or a 404 `{ success: false, message: "Resume not found" }`. Other failures return 500.

**Current access-control issue:** the query currently filters only by `_id`; its `user_id` condition is commented out. Any logged-in user who knows another resume ID may be able to read it. The handler gets the current user but does not apply that ID to the query.

#### `PATCH /api/resumes/{resumeId}`

Intended request body is a partial resume object, for example `{ "skills": ["TypeScript", "MongoDB"] }` or `{ "personalInfo": { ... } }`. On success it should return HTTP 200 with `{ success: true, message: "Resume updated successfully", data: updatedResume }`; not found/update failure currently returns 400; exceptions return 500.

**Current implementation issue:** `getCurrentUser()` returns the decoded `userId` string. The PATCH handler stores that in a variable named `user`, then uses `user._id` in the query. A string has no `_id`, so the owner-scoped update query is incorrect and is likely to fail to match. This needs correction before relying on editor saves.

#### `DELETE /api/resumes/{resumeId}`

Requires a valid cookie. No request body. Deletes only when both `_id` and `user_id` match. Success returns HTTP 200 with `{ success: true, message: "Resume deleted successfully" }`; no match returns 404; caught errors return 500.

### AI endpoints

AI handlers call `generateAiContent(prompt)` in `src/lib/gemini.ts`. The API key is read from `GEMINI_API_KEY`. These endpoints currently do not call `getCurrentUser()` and are not authenticated at the handler level.

#### `POST /api/ai/generate-summary`

Body: `{ "jobTitle": string, "experienceLevel": string, "skills"?: string[] }`. The handler requires `jobTitle` and `experienceLevel`; although the type and prompt mention skills, the prompt currently interpolates only job title and experience level. Success HTTP 201: `{ success: true, message, data: { summary: string } }`. Missing fields: 400; AI/runtime error: 500.

#### `POST /api/ai/generate-skills`

Body: `{ "jobTitle": string, "experienceLevel": string }`. Both values are required. Success HTTP 201: `{ success: true, message, data: { skills: string } }`. `skills` is the raw Gemini response text, despite the UI treating it as `string[]`; the prompt asks Gemini to return a JSON array but the server does not parse that text. Missing fields: 400; failure: 500.

#### `POST /api/ai/generate-project-description`

Actual handler body: `{ "jobTitle": string, "experienceLevel": string, "techStack": string[] }`. All three are required. Success HTTP 201 currently returns `{ success: true, message, data: { projucttDescription: string } }` (the response property is misspelled). Missing fields: 400; failure: 500.

The project editor sends the expected request keys but looks for `data.projectDescription` or `data.description`, so it does not read the actual misspelled response key. The shared `generateProjectDescriptionApi` helper uses a different body shape (`jobRole`, `projectTitle`, `techStack`) and will fail the handler’s required-field check if used as-is.

#### `POST /api/ai/generate-experience-description`

Actual handler body: `{ "jobRole": string, "experienceLevel": string, "techStack": string[], "yearsOfExperience": number }`. The handler requires `jobRole`, `experienceLevel`, and `techStack`; years are included in the prompt but not validated as required. Success HTTP 201 returns `{ success: true, message, data: { workExperienceDescription: string } }`. Missing fields: 400; failure: 500.

The work-experience component calls this actual URL and sends the expected required keys, but it looks for `experienceDescription`, `description`, or top-level `description`; it does not look for `data.workExperienceDescription`. The shared helper calls `/api/ai/generate-experience`, which does not exist, and also uses a different input shape.

#### `POST /api/ai/improve-content`

Body: `{ "content": string }`. Missing content returns 400. Success HTTP 201: `{ success: true, message: "Improved Content", data: { improvedContent: string } }`. Failure: 500. The AI prompt asks for an improved version while preserving original information.

#### `POST /api/ai/ats-score`

Body: `{ "resumeText": string }`. Missing text returns 400. Success HTTP 201: `{ success: true, message, data: { AtsScore: string } }`. `AtsScore` is the raw Gemini response, expected by the prompt to contain JSON with `atsScore`, `summary`, `strengths`, `improvements`, and `recommendations`; the handler does not parse or validate the JSON. Failure: 500.

## 6. Data model

### User document (`src/models/User.model.ts`)

- `name`: required, trimmed string
- `email`: required, trimmed, unique string
- `password`: required, minimum six characters; hashed with bcrypt before save
- `mobile`: optional at schema level, but if present must be exactly ten characters
- Mongoose timestamps: `createdAt`, `updatedAt`
- `comparePassword()` checks a candidate password against the stored hash

### Resume document (`src/models/Resume.model.ts`)

- `user_id`: required MongoDB ObjectId reference to User
- `title`: string, defaults to empty string
- `summary`: string, defaults to empty string
- `personalInfo`: `fullname`, `email`, `mobile`, `location`, `github`, `portfolio`
- `education[]`: `institute`, `degree`, `startDate`, `endDate`
- `workExperience[]`: `company`, `position`, `startDate`, `endDate`, `description`
- `projects[]`: `title`, `description`, `techStack[]`, `githubUrl`, `liveUrl`
- `skills[]`: strings
- `certifications[]`: strings
- Mongoose timestamps: `createdAt`, `updatedAt`

There are type/schema drift details: `IResume` includes `linkedIn`, but the Mongoose `personalInfo` schema does not declare it; the dashboard uses `jobTitle` and `experienceLevel`, but the resume model does not declare either. Mongoose strict schema behavior may discard undeclared fields on writes.

## 7. Shared code and infrastructure

- `src/apis/auth.api.ts`: Axios helpers for register, login, logout, and current-user lookup.
- `src/apis/resume.api.ts`: Axios helpers for list, create, and delete. Editor pages also call Axios directly for GET/PATCH.
- `src/apis/ai.api.ts`: Axios helpers for AI actions. Some helper URLs/body shapes currently disagree with their route handlers; see the endpoint notes.
- `src/lib/mongodb.ts`: connects Mongoose using `MONGO_URI`. It catches and logs connection errors instead of rethrowing, so callers may proceed after a failed connection attempt.
- `src/lib/jwt.ts`: signs and verifies JWTs. The signing secret is read from `JWT_SECRET`; verification currently reads `JWT_SECREt` (different capitalization), which should be checked against the environment configuration.
- `src/lib/getCurrentUser.ts`: reads `token` from Next cookies, verifies it, and returns `decode.userId` as a string. It throws when missing/invalid.
- `src/lib/gemini.ts`: initializes GoogleGenAI with `GEMINI_API_KEY` and generates text using model `gemini-3.5-flash-lite`.
- `src/components/AppSidebar.tsx`: shared navigation/sidebar, fetches current user and logs out.
- `src/components/StepHeader.tsx`: small step progress UI component.
- `src/components/Hero3DStage.tsx` and `Auth3DStage.tsx`: decorative interactive/3D stages for landing and auth screens.

## 8. Environment variables

The code references:

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — token signing secret
- `JWT_SECREt` — currently used by token verification due to a typo/case mismatch
- `GEMINI_API_KEY` — Google Gemini API key

Keep real values in an ignored local environment file such as `.env.local`; never put secrets in this guide or source control. Confirm and standardize the JWT variable spelling before running auth flows.

## 9. Known inconsistencies to keep in mind

These are findings from reading the current code, not claims about intended behavior:

1. `GET /api/resumes/{resumeId}` does not restrict the read to the logged-in owner.
2. `PATCH /api/resumes/{resumeId}` uses `user._id`, but `getCurrentUser()` returns a string ID.
3. JWT signing and verification use differently spelled environment variable names (`JWT_SECRET` versus `JWT_SECREt`).
4. Resume creation UI collects title/job title/experience level, but the route ignores the body and the model lacks the latter two fields.
5. The AI project-description handler returns `projucttDescription`, while the UI expects another property name.
6. The AI work-experience handler returns `workExperienceDescription`, while the UI expects other names.
7. AI helper function URLs and payloads for experience/project generation do not line up with the route contracts.
8. AI skills and ATS outputs are raw Gemini strings rather than parsed/validated JSON structures, but some UI types expect arrays/objects.
9. MongoDB connection errors are swallowed by `connectDB()`.
10. AI endpoints do not enforce authentication in their route handlers, even though the UI presents them within authenticated resume pages.
11. The generated project/experience descriptions are suggestions in the editor; applying them to a resume depends on the UI receiving the expected response property.

## 10. Short explanation for another AI

> This is a Next.js 16 App Router resume builder called ResuMind AI. It uses React/TypeScript, MongoDB/Mongoose, JWT in an HTTP-only `token` cookie, and Google Gemini. Public pages are `/` and the auth pages; `/resume` is a dashboard; `/resume/{resumeId}` is a five-section editor; nested routes provide a print preview and AI tools. Resume data is stored in a Resume Mongo document owned by `user_id`. Auth APIs are under `/api/auth`, resume CRUD is under `/api/resumes`, and Gemini tools are under `/api/ai`. The UI generally saves resume sections with PATCH. Before changing behavior, account for known code mismatches: JWT secret spelling differs between sign and verify; resume GET lacks owner scoping; resume PATCH uses `user._id` even though current-user returns a string; create-resume ignores its UI payload; and some AI response keys/helper contracts do not match their route handlers.


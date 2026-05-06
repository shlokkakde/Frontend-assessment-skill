# Help Study Abroad Frontend Assessment

Next.js admin dashboard built for the Help Study Abroad frontend technical assessment.

## Tech Stack

- Next.js App Router
- TypeScript
- Material UI
- Zustand
- NextAuth Credentials provider
- DummyJSON REST APIs

## Features

- Admin login with `POST https://dummyjson.com/auth/login`
- NextAuth session handling with a DummyJSON credentials provider
- Auth token synced into a persisted Zustand store
- Protected `/dashboard` routes through NextAuth middleware
- Users list with API-side pagination and search
- Single user detail page
- Products grid with API-side pagination, search, and category filtering
- Single product detail page with image carousel, specs, and reviews
- Responsive MUI layouts for login, lists, and detail pages

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Set these values:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-a-random-secret
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Demo DummyJSON credentials:

```text
username: emilys
password: emilyspass
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Zustand Choice

Zustand was chosen because it is small, simple, and works well for small to medium frontend apps. It avoids Redux boilerplate while still supporting clear async actions, focused stores, and persistence through middleware. In this app, authentication, users, and products each have their own store so the state shape stays easy to reason about.

## Caching Strategy

The users and products stores cache list responses by page, limit, search query, and category where relevant. Detail records are cached by ID. Cached data is persisted in localStorage for five minutes, which avoids repeating the same DummyJSON requests when users return to a list page or revisit a detail page. Refresh buttons force a fresh API call when needed.

API-side pagination is used with `limit` and `skip` so the app does not download large lists and paginate them in memory.

## Completion Notes

Done:

- Authentication, route protection, Zustand token storage
- Users list/search/pagination and user detail page
- Products search/category/pagination and product detail page
- Responsive MUI UI
- Zustand async actions and localStorage caching
- README and environment instructions

Pending:

- Create a public GitHub repository and push this project when ready to submit.

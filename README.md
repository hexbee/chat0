# AI Chat Starter

A Next.js 15 (App Router) starter template preconfigured with TypeScript, Tailwind CSS 4, and the Vercel AI SDK. Use this project as the foundation for building a conversational AI experience.

## Features

- **Next.js 15** with the App Router and React 19
- **TypeScript** for static typing and DX improvements
- **Tailwind CSS 4** with reusable design tokens and dark mode support
- **Vercel AI SDK** (installed as `@vercel/ai`) ready for provider integrations
- Utility helpers with `clsx` + `tailwind-merge` and iconography via `lucide-react`

## Getting Started

### 1. Install dependencies

```bash
pnpm install
# or
npm install
```

> **Note:** The repository is configured for PNPM, but any modern Node.js package manager (npm, Yarn, Bun) will work.

### 2. Configure environment variables

Copy the example file and provide your credentials:

```bash
cp .env.example .env.local
```

| Variable | Description |
| --- | --- |
| `OPENAI_API_KEY` | API key used by the Vercel AI SDK. |
| `OPENAI_BASE_URL` | Optional base URL if proxying requests. |
| `OPENAI_MODEL` | Default model identifier (e.g. `gpt-4o-mini`). |

### 3. Start the development server

```bash
pnpm dev
# or
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the application. The home page renders a placeholder layout that includes a sidebar and chat canvas so you can verify Tailwind styling immediately.

## Project Structure

```
app/           # App Router routes, global layout, and styles
components/    # Shared UI components (placeholder)
lib/           # Utility functions (e.g. `cn` helper)
public/        # Static assets
types/         # Shared TypeScript types
```

## Available Scripts

- `pnpm dev` – Start the development server
- `pnpm build` – Create a production build
- `pnpm start` – Run the production server
- `pnpm lint` – Run ESLint using `next lint`

## Next Steps

1. Configure the environment variables with your preferred LLM provider.
2. Implement server actions or API routes that connect to the Vercel AI SDK.
3. Replace the placeholder UI with interactive chat components tailored to your product.

# Momentia

A JavaScript and React JSX workspace for the Momentia customer website, Studio,
and admin portal. Existing Next.js starter pages remain until product pages are
requested.

- [Architecture](docs/ARCHITECTURE.md): package boundaries, themes, configuration,
  content, and development standards.
- [Design system](DESIGN.md): brand direction, semantic tokens, typography,
  backgrounds, motion, and invitation isolation.
- [Project instructions](AGENTS.md): required development guidelines and skills.

## Development

Use Node.js 24 or later and npm, then run from the repository root:

```sh
npm install
npm run dev
```

The existing customer starter runs at `http://localhost:3000`; the documentation
starter runs at `http://localhost:3001`. Editor and admin folders are reserved for
future applications.

```sh
npm run lint
npm run build
npm run format
```

Shared packages are `@repo/ui`, `@repo/config`, `@repo/content`, and
`@repo/eslint-config`. Use `.jsx` for components and pages, `.js` for other source,
and shared `index.js` exports. Do not add TypeScript source or compiler tooling.
Contact information and legal policies require approved data before publication.

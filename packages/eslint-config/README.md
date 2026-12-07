# @repo/eslint-config

Shared JavaScript and JSX lint configurations for Momentia. Export `base` for
JavaScript data/config packages, `react-internal` for shared UI, and `next-js` for
Next.js applications.

The Babel parser enables JSX without TypeScript. A small local `jsx-uses-vars`
rule marks component references for core `no-unused-vars`, preserving unused import
checks with ESLint 10. React Hooks and Next.js rules apply in their respective
configurations. Do not add TypeScript syntax, presets, or compiler checks.

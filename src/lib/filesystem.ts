export type FSNodeType = "directory" | "file";

export interface FSNode {
  name: string;
  type: FSNodeType;
  children?: FSNode[];
  content?: string;
}

export const fileSystem: FSNode = {
  name: "~",
  type: "directory",
  children: [
    {
      name: "About Me",
      type: "directory",
      children: [
        {
          name: "README.md",
          type: "file",
          content: `# Stephen Karl Hisole

> Building things on the internet while pretending to understand what I'm doing.

Senior Software Engineer based in the Philippines.

## Education

- Bachelor of Software Engineering — Central Philippine University (2019)
- Certified Blockchain Developer — Kingsland University (2018)`,
        },
      ],
    },
    {
      name: "Projects",
      type: "directory",
      children: [
        {
          name: "EventTara",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# EventTara

Philippine outdoor adventure event booking platform.
Built with Next.js 15, React 19, Supabase.

Live Demo: https://eventtara.com`,
            },
          ],
        },
        {
          name: "FundKita",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# FundKita

Community-driven crowdfunding platform.
Built with Next.js, TypeScript.

Live Demo: https://fundkita.com`,
            },
          ],
        },
        {
          name: "Pabakal",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# Pabakal

Local marketplace application.
Built with Next.js, TypeScript.

Live Demo: https://pabakal.com`,
            },
          ],
        },
        {
          name: "IIS",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# IIS

Intelligent information system.
Built with Next.js, TypeScript.

Live Demo: https://iis.app`,
            },
          ],
        },
        {
          name: "Keepsly",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# Keepsly

Digital keepsake and memory sharing platform.
Built with Next.js, TypeScript.

Live Demo: https://keepsly.app`,
            },
          ],
        },
      ],
    },
    {
      name: "Work",
      type: "directory",
      children: [
        {
          name: "2024 - Emapta Global",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# Emapta Global

**Senior Software Engineer** (May 2024 - Current)

## Achievements

- Chatbot implementation
- CI/CD automation with GitHub Actions
- Next.js migration v12 to v14
- i18n upgrade (40kB build reduction)
- Playwright testing
- Frontend performance optimizations
- Custom ESLint rules`,
            },
          ],
        },
        {
          name: "2022 - Fabletics",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# Fabletics

**Senior Software Engineer** (February 2022 - August 2023)

## Achievements

- Led team of 4 offshore engineers
- Men's Quiz Module Redesign (7% conversion increase)
- VIP Homepage Development (~17% VIP revenue increase)
- Builder.io CMS integration (30% faster turnover)
- React Native mobile features`,
            },
          ],
        },
        {
          name: "2019 - Dev Partners",
          type: "directory",
          children: [
            {
              name: "README.md",
              type: "file",
              content: `# Dev Partners

**Junior Software Engineer** (October 2019 - December 2021)

## Achievements

- Migrated 8+ ColdFusion pages to Vue.js
- Knowledge-sharing sessions
- Mentored 4 engineers`,
            },
          ],
        },
      ],
    },
    {
      name: "Skills",
      type: "directory",
      children: [
        {
          name: "README.md",
          type: "file",
          content: `# Skills

## Frontend
React, Next.js, Vue.js, React Native

## Backend
Node.js, NestJS, Magento, ColdFusion, Legacy Systems

## Tools & Practices
TypeScript, ESLint, Playwright, CI/CD, Git`,
        },
      ],
    },
    {
      name: "Contact",
      type: "file",
      content: `Email: skjghisole@yahoo.com
LinkedIn: https://linkedin.com/in/skjghisole
GitHub: https://github.com/shisole`,
    },
  ],
};

/**
 * Resolve a path like ["~", "Projects", "EventTara"] to a FSNode
 */
export function resolvePath(pathSegments: string[]): FSNode | null {
  let current: FSNode = fileSystem;
  for (const segment of pathSegments) {
    if (segment === "~" || segment === "") continue;
    if (current.type !== "directory" || !current.children) return null;
    const child = current.children.find((c) => c.name === segment);
    if (!child) return null;
    current = child;
  }
  return current;
}

/**
 * List children of a directory node
 */
export function listDirectory(node: FSNode): string[] {
  if (node.type !== "directory" || !node.children) return [];
  return node.children.map((c) =>
    c.type === "directory" ? `${c.name}/` : c.name
  );
}

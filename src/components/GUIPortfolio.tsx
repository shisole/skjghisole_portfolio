"use client";

import { fileSystem, type FSNode } from "@/lib/filesystem";

interface GUIPortfolioProps {
  onBack: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function findNode(root: FSNode, name: string): FSNode | undefined {
  if (root.name === name) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findNode(child, name);
      if (found) return found;
    }
  }
  return undefined;
}

function getReadmeContent(node: FSNode): string {
  const readme = node.children?.find((c) => c.name === "README.md");
  return readme?.content || "";
}

function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/);
  return match ? match[0] : null;
}

/** Parse bullets (lines starting with "- ") out of markdown-ish content */
function extractBullets(content: string): string[] {
  return content
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => l.replace(/^- /, ""));
}

/** Parse a work README into structured data */
function parseWorkEntry(dirName: string, content: string) {
  const lines = content.split("\n").filter(Boolean);
  // First line after "# Company" is the role line like **Senior SE** (dates)
  const companyMatch = lines.find((l) => l.startsWith("# "));
  const company = companyMatch ? companyMatch.replace(/^#\s*/, "") : dirName;

  const roleLine = lines.find((l) => l.startsWith("**"));
  let role = "";
  let dates = "";
  if (roleLine) {
    const roleMatch = roleLine.match(/\*\*(.+?)\*\*\s*\((.+?)\)/);
    if (roleMatch) {
      role = roleMatch[1];
      dates = roleMatch[2];
    }
  }

  const achievements = extractBullets(content);

  return { company, role, dates, achievements };
}

/** Parse skills content into { category: skills[] } */
function parseSkills(content: string): { category: string; items: string[] }[] {
  const sections: { category: string; items: string[] }[] = [];
  let currentCategory = "";
  for (const line of content.split("\n")) {
    if (line.startsWith("## ")) {
      currentCategory = line.replace(/^##\s*/, "");
    } else if (currentCategory && line.trim().length > 0 && !line.startsWith("#")) {
      sections.push({
        category: currentCategory,
        items: line.split(",").map((s) => s.trim()).filter(Boolean),
      });
      currentCategory = "";
    }
  }
  return sections;
}

/** Parse project README into structured data */
function parseProject(node: FSNode) {
  const content = getReadmeContent(node);
  const lines = content.split("\n").filter(Boolean);
  const name = node.name;

  // Description is the first non-heading, non-tech, non-URL line
  const descLine = lines.find(
    (l) => !l.startsWith("#") && !l.startsWith("Built with") && !l.startsWith("Live Demo")
  );
  const description = descLine?.trim() || "";

  // Tech stack from "Built with ..." line
  const techLine = lines.find((l) => l.startsWith("Built with"));
  const tech = techLine ? techLine.replace(/^Built with\s*/, "").replace(/\.$/, "") : "";

  // Live demo URL
  const urlLine = lines.find((l) => l.includes("Live Demo"));
  const url = urlLine ? extractUrl(urlLine) : null;

  return { name, description, tech, url };
}

/** Parse contact content into labelled links */
function parseContact(content: string): { label: string; value: string; href: string }[] {
  return content
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(": ");
      const value = rest.join(": ").trim();
      let href = value;
      if (label === "Email") href = `mailto:${value}`;
      else if (!value.startsWith("http")) href = `https://${value}`;
      return { label: label.trim(), value, href };
    });
}

// ---------------------------------------------------------------------------
// Sub-components (cards)
// ---------------------------------------------------------------------------

const cardBase =
  "rounded-2xl border border-white/10 bg-neutral-900/80 p-6 backdrop-blur-sm";

function AboutCard({ content }: { content: string }) {
  const lines = content.split("\n").filter(Boolean);
  const heading = lines.find((l) => l.startsWith("# "))?.replace(/^#\s*/, "") || "";
  const quote = lines.find((l) => l.startsWith("> "))?.replace(/^>\s*/, "") || "";
  const bio = lines.find(
    (l) => !l.startsWith("#") && !l.startsWith(">") && !l.startsWith("-") && l.trim().length > 0
  );
  const education = extractBullets(content);

  return (
    <div className={`${cardBase} col-span-2 flex flex-col gap-4`}>
      <h2 className="text-2xl font-bold text-green-400">About Me</h2>
      <h3 className="text-xl font-semibold text-white">{heading}</h3>
      {quote && (
        <p className="italic text-gray-400 border-l-2 border-green-400/40 pl-4">{quote}</p>
      )}
      {bio && <p className="text-gray-300 leading-relaxed">{bio}</p>}
      {education.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-green-400/80 uppercase tracking-wider mb-2">
            Education
          </h4>
          <ul className="space-y-1">
            {education.map((item, i) => (
              <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
                <span className="text-green-400 mt-0.5 shrink-0">&#x25B8;</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SkillsCard({ content }: { content: string }) {
  const categories = parseSkills(content);

  return (
    <div className={`${cardBase} col-span-1 flex flex-col gap-4`}>
      <h2 className="text-2xl font-bold text-green-400">Skills</h2>
      {categories.map((cat) => (
        <div key={cat.category}>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            {cat.category}
          </h4>
          <div className="flex flex-wrap gap-2">
            {cat.items.map((skill) => (
              <span
                key={skill}
                className="text-xs px-2.5 py-1 rounded-full border border-green-400/20 bg-green-400/5 text-green-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProjectCard({
  project,
}: {
  project: { name: string; description: string; tech: string; url: string | null };
}) {
  return (
    <div className={`${cardBase} col-span-1 flex flex-col gap-3 group hover:border-green-400/30 transition-colors duration-300`}>
      <h3 className="text-lg font-bold text-white group-hover:text-green-400 transition-colors">
        {project.name}
      </h3>
      <p className="text-gray-400 text-sm leading-relaxed flex-1">{project.description}</p>
      {project.tech && (
        <p className="text-xs text-gray-500">
          <span className="text-gray-600">Built with </span>
          {project.tech}
        </p>
      )}
      {project.url && (
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-green-400 hover:text-green-300 transition-colors mt-auto pt-2"
        >
          <span>View Live</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17L17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </a>
      )}
    </div>
  );
}

function WorkCard({
  entries,
}: {
  entries: { company: string; role: string; dates: string; achievements: string[] }[];
}) {
  return (
    <div className={`${cardBase} col-span-2 flex flex-col gap-5`}>
      <h2 className="text-2xl font-bold text-green-400">Work Experience</h2>
      <div className="relative flex flex-col gap-6 pl-4 border-l border-green-400/20">
        {entries.map((entry) => (
          <div key={entry.company} className="relative">
            {/* Timeline dot */}
            <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-neutral-900" />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h3 className="text-lg font-semibold text-white">{entry.company}</h3>
                <span className="text-xs text-gray-500">{entry.dates}</span>
              </div>
              <p className="text-sm text-green-400/80 font-medium">{entry.role}</p>
              {entry.achievements.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {entry.achievements.map((a, i) => (
                    <li key={i} className="text-gray-400 text-sm flex items-start gap-2">
                      <span className="text-green-400/60 mt-0.5 shrink-0">&#x25B8;</span>
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactCard({
  contacts,
}: {
  contacts: { label: string; value: string; href: string }[];
}) {
  return (
    <div className={`${cardBase} col-span-1 flex flex-col gap-4`}>
      <h2 className="text-2xl font-bold text-green-400">Contact</h2>
      <div className="flex flex-col gap-3">
        {contacts.map((c) => (
          <a
            key={c.label}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-sm text-gray-300 hover:text-green-400 transition-colors group"
          >
            <span className="w-16 shrink-0 text-xs text-gray-500 uppercase tracking-wider">
              {c.label}
            </span>
            <span className="truncate group-hover:underline underline-offset-2">{c.value}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function GUIPortfolio({ onBack }: GUIPortfolioProps) {
  // Resolve filesystem nodes
  const aboutNode = findNode(fileSystem, "About Me");
  const projectsNode = findNode(fileSystem, "Projects");
  const workNode = findNode(fileSystem, "Work");
  const skillsNode = findNode(fileSystem, "Skills");
  const contactNode = findNode(fileSystem, "Contact");

  // Parse content
  const aboutContent = aboutNode ? getReadmeContent(aboutNode) : "";
  const skillsContent = skillsNode ? getReadmeContent(skillsNode) : "";
  const contactEntries = contactNode?.content ? parseContact(contactNode.content) : [];

  const projects = (projectsNode?.children || [])
    .filter((c) => c.type === "directory")
    .map(parseProject);

  const workEntries = (workNode?.children || [])
    .filter((c) => c.type === "directory")
    .map((dir) => parseWorkEntry(dir.name, getReadmeContent(dir)));

  return (
    <div className="h-full w-full overflow-y-auto scrollbar-hide">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Back button */}
        <button
          onClick={onBack}
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition-colors cursor-pointer group"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="group-hover:-translate-x-0.5 transition-transform"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Bento Grid */}
        <div className="grid grid-cols-3 gap-4 auto-rows-auto">
          {/* Row 1: About (2 cols) + Skills (1 col) */}
          <AboutCard content={aboutContent} />
          <SkillsCard content={skillsContent} />

          {/* Row 2-3: Project cards (5 cards across 3 columns) */}
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}

          {/* Work Experience (2 cols) + Contact (1 col) */}
          <WorkCard entries={workEntries} />
          <ContactCard contacts={contactEntries} />
        </div>
      </div>
    </div>
  );
}

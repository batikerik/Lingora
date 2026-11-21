import { Icon } from "./icons";

// Main sections, shared by the desktop header (server) and the active-state links (client).
export const NAV = [
  { href: "/levels", label: "Learn", icon: Icon.levels, match: ["/levels", "/topics"] },
  { href: "/practice", label: "Practice", icon: Icon.quiz, match: ["/practice"] },
  { href: "/reading", label: "Reading", icon: Icon.reading, match: ["/reading"] },
  { href: "/speak", label: "Speaking", icon: Icon.speaking, match: ["/speak"] },
  { href: "/progress", label: "Progress", icon: Icon.progress, match: ["/progress"] },
];

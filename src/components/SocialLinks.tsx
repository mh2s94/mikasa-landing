import type { ReactElement } from 'react'
import { socialLinks, type SocialId } from '../data/about'

// Ikon SVG inline (tanpa pustaka ikon eksternal).
const ICONS: Record<SocialId, ReactElement> = {
  instagram: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2Zm0 1.8c-3.15 0-3.5.01-4.74.07-.9.04-1.39.2-1.71.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.12.32-.28.81-.32 1.71C3.42 8.5 3.41 8.85 3.41 12s.01 3.5.07 4.74c.04.9.2 1.39.32 1.71.17.43.37.74.69 1.06.32.32.63.52 1.06.69.32.12.81.28 1.71.32 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c.9-.04 1.39-.2 1.71-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.12-.32.28-.81.32-1.71.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.04-.9-.2-1.39-.32-1.71a2.85 2.85 0 0 0-.69-1.06 2.85 2.85 0 0 0-1.06-.69c-.32-.12-.81-.28-1.71-.32C15.5 4.01 15.15 4 12 4Zm0 3.06a4.94 4.94 0 1 1 0 9.88 4.94 4.94 0 0 1 0-9.88Zm0 1.73a3.21 3.21 0 1 0 0 6.42 3.21 3.21 0 0 0 0-6.42Zm5.14-1.93a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0Z"
      />
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.6 2h-3.2v13.3a2.6 2.6 0 1 1-2.6-2.6c.2 0 .4 0 .6.06V9.5a5.9 5.9 0 0 0-.6-.03 5.8 5.8 0 1 0 5.8 5.8V8.6a7.2 7.2 0 0 0 4.2 1.35V6.7a4.2 4.2 0 0 1-4.2-4.2V2Z"
      />
    </svg>
  ),
  facebookPage: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65c-.27-.04-1.19-.11-2.26-.11-2.24 0-3.77 1.36-3.77 3.87v2.16H7.94v2.93h2.53V21h3.03Z"
      />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65c-.27-.04-1.19-.11-2.26-.11-2.24 0-3.77 1.36-3.77 3.87v2.16H7.94v2.93h2.53V21h3.03Z"
      />
    </svg>
  ),
  telegram: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.94 4.3 18.6 20.1c-.25 1.1-.9 1.38-1.83.86l-5.06-3.73-2.44 2.35c-.27.27-.5.5-1.02.5l.36-5.18 9.42-8.51c.41-.36-.09-.56-.63-.2L6.44 12.5l-5.02-1.57C.34 10.59.32 9.85 1.66 9.33L21.14 1.8c.9-.33 1.7.2 1.4 1.5Z"
      />
    </svg>
  ),
}

export default function SocialLinks() {
  return (
    <ul className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {socialLinks.map((link) => (
        <li key={link.id}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full items-center gap-3 rounded-2xl border border-[#D7E2EA]/20 px-4 py-3 transition-colors duration-200 hover:border-[#D7E2EA]/60 motion-reduce:transition-none"
          >
            <span className="text-[#D7E2EA] transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none motion-reduce:transform-none">
              {ICONS[link.id]}
            </span>
            <span className="flex flex-col text-left leading-tight">
              <span className="text-[0.65rem] uppercase tracking-widest text-[#D7E2EA]/60">
                {link.label}
              </span>
              <span className="text-sm font-medium text-[#D7E2EA]">
                {link.handle}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

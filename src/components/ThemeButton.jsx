const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'
const MOON = '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'

export default function ThemeButton({ theme, onTheme, className = '' }) {
  const dark = theme === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button className={`btn grid size-10 place-items-center !p-0 shadow-lg ${className}`} aria-label={label} title={label} onClick={onTheme}>
      <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: dark ? SUN : MOON }} />
    </button>
  )
}

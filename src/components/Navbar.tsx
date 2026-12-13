import { useState } from 'react';
import { Camera, Lock, Menu, ShieldCheck, X } from 'lucide-react';
import { FadeIn } from './motion/MotionPrimitives';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  brandName?: string;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onOpenPhotoManager?: () => void;
}

export function Navbar({
  brandName = 'SHWETHA V',
  isAdmin,
  onOpenAdmin,
  onOpenPhotoManager,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="relative z-40 w-full px-6 md:px-10 pt-5 md:pt-7">
      <FadeIn delay={0} y={-20} duration={0.6}>
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
          <a
            href="#home"
            className="text-sm md:text-base lg:text-lg font-bold uppercase tracking-widest text-[#D7E2EA] transition-opacity duration-200 hover:opacity-75 whitespace-nowrap shrink-0"
          >
            {brandName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-between gap-6 xl:gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs xl:text-sm font-medium uppercase tracking-wider text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && onOpenPhotoManager && (
              <button
                type="button"
                onClick={onOpenPhotoManager}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Photos</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label={isAdmin ? 'Admin controls active' : 'Open Admin Mode'}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                isAdmin
                  ? 'border-[#B600A8] bg-[#B600A8]/20 text-white hover:bg-[#B600A8]/30'
                  : 'border-[#D7E2EA]/35 text-[#D7E2EA] hover:border-[#D7E2EA] hover:bg-[#D7E2EA]/10'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-[#E879F9]" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isAdmin ? 'Admin Active' : 'Admin'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/30 text-[#D7E2EA] lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </FadeIn>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mt-4 rounded-2xl border border-[#D7E2EA]/20 bg-[#121316] p-4 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-wider text-[#D7E2EA] hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

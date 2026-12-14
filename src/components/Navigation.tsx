import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { href: '#', id: 'top', label: 'About' },
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#skills', id: 'skills', label: 'Skills' },
  { href: '#experience', id: 'experience', label: 'Experience' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeId, setActiveId] = useState('top');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 40);

      if (y < 220) {
        setActiveId('top');
        return;
      }

      const sectionIds = ['projects', 'skills', 'experience', 'contact'];
      let current = 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 220) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToContact = () => {
    setIsMobileMenuOpen(false);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between gap-4">
        <a
          href="#"
          className="inline-flex items-center gap-2 font-display text-xl font-medium tracking-tight text-foreground"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border/70 bg-card/70 backdrop-blur text-[11px] font-mono text-primary shadow-soft">
            N
          </span>
          <span>
            Nino<span className="text-primary">.</span>
          </span>
        </a>

        {/* Centered Floating Pill Navigation */}
        <div className="hidden md:flex items-center rounded-full border border-border/60 bg-card/55 backdrop-blur-xl p-1 shadow-soft">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-foreground/10 text-foreground shadow-sm border border-border/50'
                    : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          <Button variant="hero" size="sm" onClick={scrollToContact}>
            Hire Me
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-card/60 backdrop-blur text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass mt-3 mx-6 rounded-2xl p-4 animate-fade-in shadow-elevated">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  activeId === link.id
                    ? 'bg-foreground/10 text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
                }`}
                onClick={() => {
                  setActiveId(link.id);
                  setIsMobileMenuOpen(false);
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
          <Button variant="hero" size="sm" className="w-full mt-3" onClick={scrollToContact}>
            Hire Me
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Navigation;

import { Button } from '@/components/ui/button';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import HeroWaveCanvas from '@/components/HeroWaveCanvas';

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28 pb-28">
      {/* 3D Particle & Code-Contour Wave Horizon */}
      <HeroWaveCanvas />

      {/* Subtle backdrop scrim behind headline for crisp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[420px] max-w-3xl rounded-full bg-background/55 blur-3xl"
      />

      <div className="container relative z-10 mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/55 backdrop-blur-xl border border-border/60 mb-8 animate-fade-in shadow-soft">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-xs tracking-wide text-muted-foreground">Available for new opportunities</span>
          </div>

          {/* Profile Image */}
          <div
            className="relative mx-auto mb-7 w-28 h-28 md:w-32 md:h-32 animate-fade-in-up"
            style={{ animationDelay: '0.05s' }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary/35 via-accent/25 to-primary/20 blur-md"
            />
            <img
              src="/images/Profile3.jpg"
              alt="Profile photo of Nino Hägglund"
              className="relative w-full h-full object-cover rounded-full border border-border/70 shadow-elevated"
              loading="lazy"
            />
          </div>

          {/* Main Heading */}
          <h1
            className="font-display text-5xl md:text-7xl font-medium mb-5 leading-[1.03] tracking-tight animate-fade-in-up"
            style={{ animationDelay: '0.1s' }}
          >
            Hi, I'm{' '}
            <span className="italic text-gradient">Nino Hägglund</span>
          </h1>

          {/* Subtitle */}
          <p
            className="text-base md:text-xl text-muted-foreground max-w-xl mx-auto mb-7 leading-relaxed animate-fade-in-up"
            style={{ animationDelay: '0.2s' }}
          >
            A junior .NET developer focused on building clean APIs, structured backends and user-friendly web applications.
          </p>

          {/* Tech Stack */}
          <div
            className="flex flex-wrap justify-center gap-2 mb-9 animate-fade-in-up"
            style={{ animationDelay: '0.3s' }}
          >
            {['ASP.NET Core', 'C#', 'Azure', 'EF Core', 'React'].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-mono bg-card/55 backdrop-blur-md border border-border/60 text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Glassmorphic Command-Style CTA Pill */}
          <div
            className="inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-3xl sm:rounded-full bg-card/60 backdrop-blur-xl border border-border/60 shadow-elevated mb-10 animate-fade-in-up"
            style={{ animationDelay: '0.4s' }}
          >
            <Button
              variant="hero"
              size="lg"
              className="rounded-full"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View My Work
              <ArrowRight className="ml-1" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="rounded-full text-foreground/90 hover:bg-foreground/10"
              onClick={() => window.open('/Nino_Hägglund_Webbutvecklare_NET.pdf', '_blank')}
            >
              <Download className="mr-1" />
              Download CV
            </Button>
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-2.5 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            {[
              { icon: Github, href: 'https://github.com/ninohaegglund', label: 'GitHub' },
              { icon: Linkedin, href: 'https://www.linkedin.com/in/nino-h%C3%A4gglund-441740307/', label: 'LinkedIn' },
              { icon: Mail, href: '#contact', label: 'Email' },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noreferrer' : undefined}
                className="p-2.5 rounded-full bg-card/55 backdrop-blur-md border border-border/60 text-muted-foreground hover:text-foreground hover:bg-card/85 hover:-translate-y-0.5 transition-all duration-200 shadow-soft"
                aria-label={label}
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <div className="w-5 h-9 rounded-full border border-border/70 bg-card/30 backdrop-blur flex justify-center pt-2">
          <div className="w-1 h-1.5 rounded-full bg-primary" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

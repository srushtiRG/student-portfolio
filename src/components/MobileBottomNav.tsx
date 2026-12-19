import { Code2, Home, Layers, LayoutGrid, Mail } from 'lucide-react';

interface MobileBottomNavProps {
  activeSection: string;
}

export function MobileBottomNav({ activeSection }: MobileBottomNavProps) {
  const items = [
    { id: 'about', label: 'Home', href: '#about', icon: Home },
    { id: 'skills', label: 'Skills', href: '#skills', icon: Code2 },
    { id: 'projects', label: 'Projects', href: '#projects', icon: LayoutGrid },
    { id: 'architecture', label: 'Flows', href: '#architecture', icon: Layers },
    { id: 'contact', label: 'Contact', href: '#contact', icon: Mail },
  ];

  return (
    <nav
      aria-label="Mobile app bottom navigation"
      className="md:hidden sticky bottom-0 z-40 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-background/95 dark:bg-dark-background/95 px-1.5 py-1.5 grid grid-cols-5 gap-1"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        return (
          <a
            key={item.id}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-md transition-colors duration-150 ${
              isActive
                ? 'text-orange-accent'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-orange-accent'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-[10px] leading-tight">{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}

import type { ReactNode } from 'react';

interface SectionHeadingProps {
  children: ReactNode;
}

export default function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <h2 className="font-serif text-lg lg:text-xl font-bold text-text-primary mb-4">
      {children}
    </h2>
  );
}

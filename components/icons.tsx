import type { LucideProps } from 'lucide-react';

export const Icons = {
  logo: (props: LucideProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4.6 11a5 5 0 0 1 .4-2.1 5 5 0 0 1 5.5-3.4 5 5 0 0 1 4.9 1.4 5 5 0 0 1 1.5 5.1 5 5 0 0 1-5 4.5 5 5 0 0 1-5.1-2.1 5 5 0 0 1 .8-5.4z" />
      <path d="M12 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0z" />
      <path d="M12 12a2 2 0 1 0 0 4 2 2 0 1 0 0-4z" />
      <path d="m14.2 12.3-.8-.5" />
      <path d="M12 10a2 2 0 1 0-4 0 2 2 0 1 0 4 0z" />
      <path d="M12 10a2 2 0 1 0 0-4 2 2 0 1 0 0 4z" />
      <path d="m9.8 11.7.8.5" />
      <path d="M10 14a2 2 0 1 0-4 0 2 2 0 1 0 4 0z" />
      <path d="M10 14a2 2 0 1 0 0-4 2 2 0 1 0 0 4z" />
      <path d="m11.7 14.2-.5-.8" />
      <path d="M14 14a2 2 0 1 0 0 4 2 2 0 1 0 0-4z" />
      <path d="M14 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0z" />
      <path d="m12.3 9.8.5.8" />
      <path d="M12 12v-2" />
      <path d="M12 14v2" />
      <path d="M14 12h2" />
      <path d="M8 12H6" />
      <path d="m14 14 1.5 1.5" />
      <path d="m8.5 8.5-1.5-1.5" />
      <path d="m14 10-1.5-1.5" />
      <path d="m8.5 15.5 1.5-1.5" />
    </svg>
  ),
};

export type Icon = keyof typeof Icons;

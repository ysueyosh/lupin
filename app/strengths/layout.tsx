import { PAGES, pageMetadata } from '../lib/seo';

export const metadata = pageMetadata(PAGES.strengths);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

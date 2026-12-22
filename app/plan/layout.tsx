import { PAGES, pageMetadata } from '../lib/seo';

export const metadata = pageMetadata(PAGES.plan);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

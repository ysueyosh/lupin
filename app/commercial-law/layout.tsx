import { PAGES, pageMetadata } from '../lib/seo';

export const metadata = pageMetadata(PAGES.commercialLaw);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

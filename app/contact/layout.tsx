import { PAGES, pageMetadata } from '../lib/seo';

export const metadata = pageMetadata(PAGES.contact);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

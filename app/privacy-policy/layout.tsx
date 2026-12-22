import { PAGES, pageMetadata } from '../lib/seo';

export const metadata = pageMetadata(PAGES.privacyPolicy);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

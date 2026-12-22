import { JsonLd } from './components/blog/BlogParts';
import HomePage from './components/HomePage';
import { getAllPosts, toMeta } from './lib/blog';
import { HOME_FAQ } from './lib/home-faq';
import {
  businessJsonLd,
  faqJsonLd,
  PAGES,
  pageMetadata,
  websiteJsonLd,
} from './lib/seo';

export const metadata = pageMetadata(PAGES.home);

export default function Page() {
  return (
    <>
      <JsonLd data={[businessJsonLd, websiteJsonLd, faqJsonLd(HOME_FAQ)]} />
      <HomePage posts={getAllPosts().slice(0, 3).map(toMeta)} />
    </>
  );
}

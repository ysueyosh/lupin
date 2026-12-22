import HomePage from './components/HomePage';
import { getAllPosts, toMeta } from './lib/blog';

export default function Page() {
  return <HomePage posts={getAllPosts().slice(0, 3).map(toMeta)} />;
}

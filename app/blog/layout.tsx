import ContactFloating from '../components/ContactFloating';
import Footer from '../components/Footer';
import NavHeader from '../components/NavHeader';

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <NavHeader currentPage="/blog" />
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
      <ContactFloating href="/contact" />
    </div>
  );
}

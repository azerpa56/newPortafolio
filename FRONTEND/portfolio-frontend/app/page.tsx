import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Gorazer } from './components/Gorazer';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { ContactModal } from './components/ContactModal';
import { ConnectionBanner } from './components/ConnectionBanner';
import { ServiceWorker } from './components/ServiceWorker';

export default function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      <Header />
      <main>
        <Hero />
        <About />
        <Gorazer />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <WhatsAppButton />
      <ScrollToTopButton />
      <ContactModal />
      <ConnectionBanner />
      <ServiceWorker />
    </div>
  );
}

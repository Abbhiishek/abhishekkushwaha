import ContactCTA from '@/components/home/ContactCTA';
import Craft from '@/components/home/Craft';
import Hero from '@/components/home/Hero';
import Tools from '@/components/home/Tools';

export default function Home() {
  return (
    <main className="flex w-full flex-col items-center pb-8">
      <Hero />
      <div className="flex w-full flex-col items-center gap-28 pt-[24vh] lg:gap-36">
        <Craft />
        <Tools />
        <ContactCTA />
      </div>
    </main>
  );
}

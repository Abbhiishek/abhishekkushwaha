import ContactCTA from '@/components/home/ContactCTA';
import Craft from '@/components/home/Craft';
import Hero from '@/components/home/Hero';
import SelectedWork from '@/components/home/SelectedWork';
import SelectedWriting from '@/components/home/SelectedWriting';
import { getAllBlogPosts } from '@/lib/blogs';

export default function Home() {
  // Newest first; the home page shows the latest three.
  const posts = getAllBlogPosts().slice(0, 3);

  return (
    <main className="flex w-full flex-col items-center pb-8">
      <Hero />
      <div className="flex w-full flex-col items-center gap-28 pt-[24vh] lg:gap-36">
        <Craft />
        <SelectedWork />
        <SelectedWriting posts={posts} />
        <ContactCTA />
      </div>
    </main>
  );
}

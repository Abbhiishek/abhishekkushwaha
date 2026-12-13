import { permanentRedirect } from 'next/navigation';

// The degree now sits in the About page's timeline; old links land there.
export default function EducationPage() {
  permanentRedirect('/about');
}

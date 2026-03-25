import CategorySection from '@/components/home/CategorySection';
import DealsSection from '@/components/home/DealsSection';

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <CategorySection />
      <DealsSection />
    </main>
  );
}

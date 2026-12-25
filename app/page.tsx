import { BeyondEarths } from '../components/home/BeyondEarths';
import { CharacterShowcase } from '../components/home/CharacterShowcase';
import { DailyTransmission } from '../components/home/DailyTransmission';
import { Hero } from '../components/home/Hero';
import { MultiverseIntro } from '../components/home/MultiverseIntro';
import { SuitMuseum } from '../components/home/SuitMuseum';
import { VillainArchive } from '../components/home/VillainArchive';

export default function HomePage() {
  return (
    <main>
      <Hero />
      <MultiverseIntro />
      <CharacterShowcase />
      <VillainArchive />
      <SuitMuseum />
      <BeyondEarths />
      <DailyTransmission />
    </main>
  );
}

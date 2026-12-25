import { notFound } from 'next/navigation';
import { CharacterExhibition } from '../../../components/character/CharacterExhibition';
import { connectionsOf, neighbours, storiesOf, themeFor } from '../../../lib/archive';
import { characters, getCharacter } from '../../../lib/data';

export function generateStaticParams() {
  return characters.map(c => ({ slug: c.slug }));
}

export default async function CharacterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCharacter(slug);
  if (!c) notFound();

  const theme = themeFor(c);
  const connections = connectionsOf(c);
  const stories = storiesOf(c);
  const { prev, next, index } = neighbours(c);

  return (
    <CharacterExhibition
      character={c}
      theme={theme}
      connections={connections}
      stories={stories}
      prev={prev}
      next={next}
      index={index}
      total={characters.length}
    />
  );
}

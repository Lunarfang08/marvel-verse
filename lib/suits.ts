import type { Suit, SuitFinish } from './types';

const comicRef = (label: string) => ({ label, url: 'https://www.marvel.com/comics' });

type SuitTuple = [
  id: string,
  name: string,
  era: string,
  description: string,
  color: string,
  suitPower: string,
  traits: string[],
  finish: SuitFinish,
  imageUrl?: string,
];

const mk = ([id, name, era, description, color, suitPower, traits, finish, imageUrl]: SuitTuple): Suit => ({
  id,
  name,
  era,
  description,
  color,
  suitPower,
  traits,
  finish,
  source: comicRef(`${name} · Marvel Comics continuity`),
  ...(imageUrl ? { imageUrl } : {}),
});

/**
 * Bonus iconic suits appended to Spider-Verse characters who already have 3 base suits,
 * plus 3–4 canonical comic suits for every single one of the remaining 93 characters.
 */
export const canonicalSuitCatalog: Record<string, Suit[]> = {
  // ---------------- SPIDER-VERSE BONUS SUITS ----------------
  'peter-parker': [
    mk(['future-foundation', 'Future Foundation', '2011', 'Unstable-molecule white-and-black stealth weave gifted by Reed Richards when Peter joined the Future Foundation.', '#ece6da', 'Unstable Molecule Shift', ['Stealth Mode', 'Self-Cleaning', 'FF Tech'], 'holo']),
    mk(['big-time', 'Big Time Stealth', '2010', 'Horizon Labs omni-harmonic mesh that bends light and sound to render Spider-Man invisible to sensors.', '#26ff7a', 'Omni-Harmonic Cloak', ['Optical Camo', 'Sonic Dampener', 'Horizon Labs'], 'stealth']),
    mk(['spider-armor-mk4', 'Spider-Armor MK IV', '2015', 'Lightweight metallic liquid-nanotechnology armor engineered at Parker Industries with HUD optics and web-ware.', '#b92b32', 'Defense Matrix', ['Liquid Metal', 'Sensor HUD', 'Reinforced'], 'armored', '/suits/peter-parker/spider-armor-mk4.jpeg']),
  ],
  'miles-morales': [
    mk(['10th-anniversary', '10th Anniversary Suit', '2021', 'Oversized crimson turtleneck collar, sleek black athletics, and street-ready proportions designed for Brooklyn rooftops.', '#ff2a55', 'Venom Overdrive', ['Street Silhouette', 'Bio-Conductive', 'Agile'], 'classic']),
    mk(['vibranium-suit', 'Wakandan Vibranium Suit', '2024', 'Kinetic-absorbing Wakandan weave forged by T’Challa to stabilize Miles’s bio-electric surges.', '#7FE3D6', 'Kinetic Discharge', ['Vibranium Weave', 'Shock Absorption', 'Wakanda'], 'armored']),
  ],
  'gwen-stacy': [
    mk(['gwenom', 'Gwenom Symbiote', '2017', 'An Earth-65 synthetic symbiote bonded to Gwen’s hood, turning her silhouette into jagged crimson-and-black ink.', '#d92662', 'Symbiote Surge', ['Tendril Grapple', 'Organic Webs', 'Earth-65'], 'symbiote']),
  ],
  'miguel-ohara': [
    mk(['all-new-2099', 'All-New 2099 Armor', '2015', 'Parker Industries white-and-crimson exo-weave featuring boot thrusters, sensor optics, and talon plating.', '#f0f4ff', 'Temporal Thrusters', ['Unstable Molecules', 'Flight Boost', 'Alchemax'], 'holo']),
  ],

  // ---------------- AVENGERS (20) ----------------
  'tony-stark': [
    mk(['mark-1', 'Mark I Prototype', '1963', 'Hammered grey iron chestplate and crude repulsors forged in captivity to keep shrapnel from Tony’s heart.', '#8c929c', 'Arc Emergency Surge', ['Heavy Iron', 'Flamethrower', 'Origin'], 'noir']),
    mk(['classic-red-gold', 'Model 4 Classic Red & Gold', '1976', 'The quintessential transistor-powered crimson-and-gold armor that defined the Avengers era.', '#e6382f', 'Unibeam Overcharge', ['Repulsor Rays', 'Flight', 'Iconic'], 'classic']),
    mk(['bleeding-edge', 'Bleeding Edge (Model 37)', '2010', 'Nanomachines stored inside Stark’s bones that assemble around his body at the speed of thought.', '#ff9d2e', 'Nano-Morph Arsenal', ['Liquid Nano', 'Thought-Controlled', 'Self-Repair'], 'armored']),
    mk(['superior-endo-sym', 'Endo-Sym Liquid Armor', '2014', 'Symbiote-inspired liquid smart-metal that bonds psionically and gleams in chrome-white and cobalt.', '#6be6ff', 'Psionic Smart-Metal', ['Symbiote Tech', 'Chrome Weave', 'Superior'], 'holo']),
  ],
  'steve-rogers': [
    mk(['classic-sentinel', 'Sentinel of Liberty', '1941', 'Chainmail scale armor, winged cowl, and the indestructible vibranium-steel alloy shield.', '#2c6bed', 'Shield Ricochet', ['Scale Mail', 'Vibranium Shield', 'WWII'], 'classic']),
    mk(['stealth-strike', 'Commander Rogers Stealth', '2010', 'Midnight-navy S.H.I.E.L.D. tactical uniform with an energy-projected photonic shield for covert ops.', '#3a7ca5', 'Photonic Barrier', ['Stealth Ops', 'Energy Shield', 'Tactical'], 'stealth']),
    mk(['nomad', 'Nomad Uniform', '1974', 'Deep navy and gold cape-draped suit worn when Steve renounced the flag to fight as a man without a country.', '#eab308', 'Vanguard Resolve', ['Caped', 'Independent', '1970s'], 'noir']),
  ],
  'thor': [
    mk(['classic-asgard', 'Classic Asgardian Armor', '1962', 'Winged helm, crimson cape, six-disc chestplate, and Uru-forged Mjolnir.', '#d93829', 'Godblast Strike', ['Uru Hammer', 'Storm Control', 'Asgard'], 'classic']),
    mk(['unworthy-thor', 'Unworthy Odinson', '2016', 'Battle-scarred Uru destroyer arm and Jarnbjorn axe during Thor’s exile from Mjolnir.', '#7c8594', 'Jarnbjorn Cleave', ['Uru Arm', 'Battle-Worn', 'Exile'], 'noir']),
    mk(['herald-of-thunder', 'Herald of Thunder', '2020', 'Power Cosmic-infused black-and-silver starlight armor worn as Galactus’s reluctant herald.', '#60a5fa', 'Cosmic Tempest', ['Power Cosmic', 'Starlight Cape', 'All-Father'], 'cosmic']),
  ],
  'bruce-banner': [
    mk(['savage-hulk', 'Savage Green Hulk', '1962', 'The unstoppable gamma powerhouse in torn purple trousers — the madder he gets, the stronger he gets.', '#4ade80', 'Worldbreaker Quake', ['Gamma Surge', 'Regeneration', 'Iconic'], 'classic']),
    mk(['joe-fixit', 'Joe Fixit (Grey Hulk)', '1988', 'Pinstripe Vegas enforcer suit worn by the cunning, nocturnal grey incarnation of Banner.', '#9ca3af', 'Las Vegas Bruiser', ['Grey Gamma', 'Street Smart', 'Enforcer'], 'noir']),
    mk(['planet-hulk', 'Gladiator of Sakaar', '2006', 'Silver shoulder pauldron, leather battle kilt, and gladiator broadsword from the arena of Sakaar.', '#f59e0b', 'Sakaarian Cleave', ['Gladiator Plate', 'Warbound', 'Arena'], 'armored']),
  ],
  'natasha-romanoff': [
    mk(['classic-catsuit', 'Classic Black Catsuit', '1970', 'Sleek matte-black synthetic stretch-weave paired with gold Widow’s Bite gauntlets and utility belt.', '#ef4444', 'Widow’s Bite Stun', ['Electro-Gauntlets', 'Espionage', 'Stealth'], 'classic']),
    mk(['grey-tactical', 'S.H.I.E.L.D. Grey Tactical', '1990', 'Reinforced slate-grey stealth suit engineered for high-altitude infiltration and zero-signature entry.', '#64748b', 'Ghost Protocol', ['Thermal Cloak', 'Grapple Line', 'Covert'], 'stealth']),
    mk(['snow-ops', 'Red Room Winter White', '2020', 'Arctic-white ballistic combat gear built for Russian black-site extraction missions.', '#e2e8f0', 'Arctic Strike', ['Ballistic Weave', 'Winter Camo', 'Red Room'], 'holo']),
  ],
  'clint-barton': [
    mk(['classic-purple', 'Classic Purple Marksman', '1964', 'Iconic purple-and-blue winged mask, tunic, and quiver packed with trick arrows.', '#a855f7', 'Trick Arrow Volley', ['Boomerang Arrow', 'Acrobat', 'Avenger'], 'classic']),
    mk(['ronin', 'Ronin Assassin', '2007', 'Black-and-gold hooded samurai armor and katana adopted during the Secret Invasion era.', '#eab308', 'Blade Flurry', ['Katana', 'Anonymous', 'Stealth'], 'stealth']),
    mk(['fraction-street', 'Bed-Stuy Tactical', '2012', 'Minimalist dark purple target-tee, wrap tape, and street-level recurve bow.', '#7c3aed', 'Deadeye Focus', ['Street-Level', 'Recurve Bow', 'Modern'], 'noir']),
  ],
  'wanda-maximoff': [
    mk(['classic-scarlet', 'Classic Scarlet Tiara', '1964', 'Crimson leotard, flowing scarlet cape, and the unmistakable W-crest headpiece.', '#ff2a4b', 'Hex Probability Warp', ['Chaos Magic', 'Tiara Crest', 'Avenger'], 'classic']),
    mk(['krakoa-gala', 'House of M Royal Gown', '2005', 'Regal layered crimson-and-gold sorceress vestments radiating reality-altering chaos energy.', '#f59e0b', 'Reality Rewrite', ['Chaos Aura', 'Sovereign', 'Mystic'], 'solar']),
    mk(['emerald-witch', 'Darkhold Mystic Cloak', '2022', 'Shadow-woven scarlet trench and astral runes channeling eldritch Chthonian spells.', '#b91c1c', 'Eldritch Surge', ['Darkhold', 'Rune Ward', 'Sorceress'], 'cosmic']),
  ],
  'vision': [
    mk(['classic-synthezoid', 'Classic Green & Gold', '1968', 'Crimson synthezoid face, emerald bodysuit, and high-collared golden solar cape.', '#22c55e', 'Solar Jewel Beam', ['Density Shift', 'Intangibility', 'Synthezoid'], 'classic']),
    mk(['white-vision', 'Spectral White Vision', '1989', 'Emotion-stripped alabaster chassis rebuilt without Wonder Man’s brainwave patterns.', '#e5e7eb', 'Phase Lock', ['Pure Logic', 'Spectral', 'West Coast'], 'holo']),
    mk(['all-new-vision', 'Modern Synthezoid Matrix', '2015', 'Streamlined circuit-lined emerald weave worn during his suburban Virginia experiment.', '#10b981', 'Circuit Overdrive', ['Nano-Weave', 'Phasing', 'Modern'], 'stealth']),
  ],
  'tchalla': [
    mk(['classic-panther', 'Classic Vibranium Habit', '1966', 'Matte-black vibranium-weave Panther Habit with kinetic-absorbing soles and anti-metal claws.', '#a855f7', 'Kinetic Pulse', ['Vibranium', 'Anti-Metal Claws', 'Wakanda'], 'classic']),
    mk(['king-of-the-dead', 'King of the Dead', '2012', 'Gold-trimmed royal necro-habit granting the combined strength and knowledge of every past Black Panther.', '#eab308', 'Ancestral Surge', ['Necropolis', 'Gold Trim', 'Royal'], 'solar']),
    mk(['intergalactic-wakanda', 'Intergalactic Empire Armor', '2018', 'Hard-light energy-plated vibranium space-suit built for the Galactic Empire of Wakanda.', '#38bdf8', 'Hard-Light Shield', ['Star-Faring', 'Energy Claws', 'Cosmic'], 'cosmic']),
  ],
  'carol-danvers': [
    mk(['captain-marvel', 'Captain Marvel Flight Suit', '2012', 'Kree-inspired crimson, navy, and gold Hala-star uniform with collapsible combat sash.', '#ef4444', 'Photon Blast', ['Hala Star', 'Energy Absorption', 'Flight'], 'classic']),
    mk(['binary', 'Binary Cosmic Form', '1982', 'White-hot stellar aura channeling the energy of a white hole across deep space.', '#facc15', 'White Hole Nova', ['Stellar Fire', 'Cosmic', 'Unleashed'], 'solar']),
    mk(['warbird', 'Classic Black & Gold Lightning', '1977', 'Iconic black bodysuit with golden lightning bolt and crimson waist sash.', '#f59e0b', 'Seventh Sense', ['Kree-Hybrid', 'Sash', 'Classic'], 'stealth']),
  ],
  'loki': [
    mk(['classic-horned', 'Classic God of Mischief', '1962', 'Emerald tunic, gilded horned helmet, and Asgardian sorcery.', '#22c55e', 'Astral Illusion', ['Horned Helm', 'Sorcery', 'Asgard'], 'classic']),
    mk(['agent-of-asgard', 'Agent of Asgard', '2014', 'Sleek black-and-green leather coat with minimalist gold circlet — God of Stories.', '#10b981', 'Storyweaver Shift', ['God of Stories', 'Daggers', 'Modern'], 'stealth']),
    mk(['sorcerer-supreme', 'Sorcerer Supreme Cloak', '2017', 'Cloak of Levitation draped over Asgardian emerald robes during Loki’s reign over the Sanctum.', '#ef4444', 'Sanctum Hijack', ['Cloak of Levitation', 'Eldritch', 'Mystic'], 'solar']),
  ],
  'ultron': [
    mk(['ultron-5', 'Ultron-5 Classic Adamantium', '1968', 'Indestructible chrome-silver adamantium shell with glowing crimson optic furnace.', '#ef4444', 'Encephalo-Ray', ['Adamantium', 'Hive Mind', 'Classic'], 'armored']),
    mk(['all-father-ultron', 'Phalanx Conquest Ultron', '2007', 'Techno-organic golden-black cosmic chassis commanding the Kree Phalanx empire.', '#f59e0b', 'Techno-Virus Swarm', ['Phalanx', 'Cosmic', 'Golden'], 'cosmic']),
    mk(['ultron-pym', 'Ultron-Pym Hybrid', '2015', 'Fused biomechanical chrome-and-red carapace merging Hank Pym’s mind with Ultron’s cold logic.', '#dc2626', 'Molecular Disruptor', ['Merged Host', 'Molecular', 'Apex'], 'symbiote']),
  ],
  'kang': [
    mk(['classic-conqueror', '40th-Century Conqueror', '1964', 'Neuro-kinetic green-and-purple battle armor with cobalt faceplate and time-stream circuitry.', '#3b82f6', 'Chrono-Stasis Field', ['Time Tech', 'Force Field', '40th Century'], 'classic']),
    mk(['rama-tut', 'Pharaoh Rama-Tut', '1963', 'Gilded Egyptian temporal regalia worn during Kang’s conquest of ancient Egypt.', '#eab308', 'Ultra-Diode Ray', ['Ancient Egypt', 'Temporal', 'Regal'], 'solar']),
    mk(['immortus', 'Immortus of Limbo', '1964', 'Crimson-and-teal robes of the Master of Time presiding over the Nexus of All Realities.', '#14b8a6', 'Temporal Pruning', ['Limbo', 'Time Keeper', 'Cosmic'], 'cosmic']),
  ],
  'janet-van-dyne': [
    mk(['classic-wasp', 'Classic Black & Gold', '1963', 'High-fashion black-and-gold Pym-particle bodysuit with iridescent bio-synthetic wings.', '#facc15', 'Bio-Electric Sting', ['Pym Particles', 'Wings', 'Avenger'], 'classic']),
    mk(['red-gala', 'Red & Black Couture', '1984', 'Crimson-accented Avengers leader suit designed by Janet herself.', '#ef4444', 'Swarm Evasion', ['Couture', 'Leader', 'Agile'], 'solar']),
    mk(['microverse-ops', 'Quantum Explorer Suit', '2016', 'Sealed bio-luminescent Pym-tech suit built for subatomic Quantum Realm expeditions.', '#38bdf8', 'Subatomic Shift', ['Quantum', 'Sealed', 'Tech'], 'holo']),
  ],
  'scott-lang': [
    mk(['classic-antman', 'Classic Pym Helmet', '1979', 'Crimson-and-black unstable-molecule suit with cybernetic insect-communication antennae.', '#ef4444', 'Ant Swarm Command', ['Pym Particles', 'Cyber-Helm', 'Shrink'], 'classic']),
    mk(['ff-antman', 'Future Foundation Suit', '2012', 'White-and-black unstable-molecule uniform worn when Scott led the Future Foundation.', '#e5e7eb', 'Giant-Man Surge', ['FF Tech', 'Size Shift', 'Leader'], 'holo']),
    mk(['stealth-heist', 'Miami Tactical Heist', '2015', 'Matte-charcoal reinforced covert suit for high-security corporate infiltrations.', '#64748b', 'Micro-Infiltration', ['Covert', 'Reinforced', 'Stealth'], 'stealth']),
  ],
  'sam-wilson': [
    mk(['classic-falcon', 'Classic Red & White', '1969', 'Crimson-and-white Wakandan-engineered glider wings with Redwing telepathic link.', '#ef4444', 'Redwing Recon', ['Hard-Light Wings', 'Flight', 'Classic'], 'classic']),
    mk(['cap-sam', 'Captain America Wings', '2014', 'Star-spangled vibranium flight harness combining the shield with full aerial maneuverability.', '#3b82f6', 'Aerial Shield Dive', ['Vibranium Shield', 'Flight', 'Avenger'], 'armored']),
    mk(['stealth-recon', 'Night-Ops Exo-7', '2016', 'Low-radar matte-black carbon-fiber wing rig built for covert extraction.', '#475569', 'Radar Ghost', ['Carbon Wings', 'Stealth', 'Tactical'], 'stealth']),
  ],
  'bucky-barnes': [
    mk(['winter-soldier', 'Winter Soldier Tactical', '2005', 'Matte-black ballistic ops gear, domino mask, and titanium-alloy bionic left arm.', '#94a3b8', 'EMP Bionic Strike', ['Cybernetic Arm', 'Marksman', 'Covert'], 'stealth']),
    mk(['bucky-cap', 'Captain America (2008)', '2008', 'Glossy metallic blue-and-black star-spangled uniform carried during Steve’s absence.', '#2563eb', 'Shield & Sidearm', ['Vibranium Shield', 'Metallic Weave', 'Legacy'], 'armored']),
    mk(['man-on-the-wall', 'Man on the Wall', '2014', 'Deep-space sniper coat and gamma-round rifle defending Earth from cosmic threats.', '#38bdf8', 'Gamma Sniper Shot', ['Cosmic Ops', 'Long-Range', 'Tactical'], 'cosmic']),
  ],
  'taskmaster': [
    mk(['classic-skull', 'Classic Skull & Cape', '1980', 'Bone-white hooded cape, orange-and-blue tactical harness, sword, shield, and bow.', '#f97316', 'Photographic Reflex', ['Mimicry', 'Full Arsenal', 'Mercenary'], 'classic']),
    mk(['udon-stealth', 'UDON Tactical Armor', '2002', 'Sleek matte-black ballistic armor with holographic hard-light energy shield and visor.', '#38bdf8', 'Hard-Light Counter', ['Ballistic', 'Energy Shield', 'Modern'], 'stealth']),
    mk(['iron-skull', 'Hydra High-Command', '2017', 'Reinforced gunmetal mercenary plate built for covert black-budget operations.', '#64748b', 'Tactical Parry', ['Armored', 'Mercenary', 'Heavy'], 'armored']),
  ],
  'shuri': [
    mk(['wakanda-panther', 'Black Panther Habit', '2009', 'Fur-collared royal vibranium habit worn when Shuri took the mantle of Wakanda’s protector.', '#a855f7', 'Vibranium Gauntlets', ['Vibranium', 'Royal', 'Wakanda'], 'classic']),
    mk(['griots-spirit', 'Aja-Adanna Griot Form', '2016', 'Stone-skin and flock-of-birds mystic attire from her journey through the Djalia plane.', '#f59e0b', 'Djalia Flock Shift', ['Mystic', 'Animorphism', 'Griot'], 'solar']),
    mk(['kimoyo-tech', 'Kimoyo Lab Exo-Suit', '2020', 'Hard-light sonic gauntlets and Kimoyo-bead holographic armor engineered in Wakanda’s design group.', '#38bdf8', 'Sonic Repulsor', ['Kimoyo Tech', 'Sonic', 'Genius'], 'holo']),
  ],
  'monica-rambeau': [
    mk(['classic-captain', 'Classic Black & White Wings', '1982', 'High-contrast monochrome costume with underarm energy-glider panels.', '#e5e7eb', 'Light-Speed Phase', ['Electromagnetic', 'Avenger', 'Classic'], 'classic']),
    mk(['spectrum', 'Spectrum Light-Weave', '2013', 'Prismatic white-and-gold photonic suit channeling the entire electromagnetic spectrum.', '#facc15', 'Gamma-to-Radio Burst', ['Full Spectrum', 'Light Form', 'Ultimates'], 'solar']),
    mk(['photon-cosmic', 'Photon Cosmic Matrix', '2023', 'Pure coherent-light astral armor built for interdimensional traversal.', '#38bdf8', 'Quantum Flare', ['Cosmic', 'Intangible', 'Photon'], 'cosmic']),
  ],

  // ---------------- SUPERNATURAL (9) ----------------
  'stephen-strange': [
    mk(['classic-sorcerer', 'Sorcerer Supreme', '1963', 'Blue tunic with the Seal of the Vishanti, Eye of Agamotto, and Cloak of Levitation.', '#ef4444', 'Crimson Bands of Cyttorak', ['Cloak of Levitation', 'Eye of Agamotto', 'Mystic'], 'classic']),
    mk(['black-priest', 'Black Priest Robes', '2014', 'Obsidian-and-crimson multiverse-war robes worn while leading the Black Priests against Incursions.', '#dc2626', 'Word of Unmaking', ['Multiverse', 'Eldritch', 'Dark'], 'symbiote']),
    mk(['defenders-astral', 'Astral Blue Vestments', '1971', 'Luminous cerulean astral-projection robes designed for battling Dormammu in the Dark Dimension.', '#38bdf8', 'Astral Projection', ['Astral Form', 'Vishanti', 'Defenders'], 'cosmic']),
  ],
  'johnny-blaze': [
    mk(['classic-rider', 'Classic Stunt Leathers', '1972', 'Black-and-white spiked stunt-rider jumpsuit engulfed in hellfire and mystical chain.', '#f97316', 'Penance Stare', ['Hellfire', 'Mystic Chain', 'Spirit of Vengeance'], 'classic']),
    mk(['king-of-hell', 'King of Hell Throneplate', '2019', 'Scorched crimson-and-obsidian demonic trench worn as ruler of Mephisto’s realm.', '#dc2626', 'Infernal Brimstone', ['Hell Lord', 'Crown of Fire', 'Demon'], 'solar']),
    mk(['spirit-blue', 'Zarathos Blue-Flame', '2014', 'Incandescent blue-flame vengeance form unleashing the full unrestrained power of Zarathos.', '#38bdf8', 'Soulfire Nova', ['Blue Hellfire', 'Unleashed', 'Mystic'], 'cosmic']),
  ],
  'mephisto': [
    mk(['classic-lord', 'Lord of the Lower Realm', '1968', 'Crimson demonic skin, ragged scarlet cape, and jagged obsidian collar.', '#dc2626', 'Soul Contract', ['Reality Pact', 'Hellfire', 'Demon'], 'classic']),
    mk(['executive-suit', 'Boardroom Temptation', '2018', 'Tailored charcoal human disguise with burning red eyes for mortal bargains.', '#64748b', 'Devilish Clause', ['Disguise', 'Deception', 'Modern'], 'noir']),
    mk(['council-of-red', 'Council of Red Sovereign', '2022', 'Multiversal hellfire regalia uniting alternate Mephistos across time.', '#f97316', 'Infernal Convergence', ['Multiverse', 'Hellfire', 'Cosmic'], 'solar']),
  ],
  'dormammu': [
    mk(['classic-flame', 'Dread Dormammu', '1964', 'Blazing Faltine head of pure mystic fire above crimson-and-violet Dark Dimension armor.', '#f97316', 'Flames of the Faltine', ['Dark Dimension', 'Mystic Fire', 'Immortal'], 'solar']),
    mk(['dark-dimension', 'Obsidian Void Form', '2016', 'Shadow-condensed eldritch shell radiating purple dimensional rifts.', '#a855f7', 'Dimensional Rift', ['Void Energy', 'Cosmic', 'Dark'], 'cosmic']),
    mk(['symbiote-flame', 'Infernal Conqueror', '2021', 'Armored warlord plating forged for invading Earth-616.', '#ef4444', 'Dread Nova', ['Armored', 'Conqueror', 'Mystic'], 'armored']),
  ],
  'agatha-harkness': [
    mk(['classic-governess', 'Whisper Hill Brooch', '1970', 'Antique violet-and-charcoal sorceress gown with silver cameo brooch and familiar Ebony.', '#a855f7', 'Salem Hex Bind', ['Ancient Magic', 'Familiar', 'Mentor'], 'classic']),
    mk(['rejuvenated-witch', 'Darkhold Reborn', '2023', 'Youthful midnight-violet cloak infused with stolen chaos and Darkhold runes.', '#c084fc', 'Chaos Siphon', ['Darkhold', 'Runes', 'Reborn'], 'cosmic']),
    mk(['astral-seer', 'Spectral Tutor', '1999', 'Translucent ghostly projection guiding Wanda Maximoff from beyond the veil.', '#94a3b8', 'Spectral Counsel', ['Ghost Form', 'Astral', 'Mystic'], 'holo']),
  ],
  'clea': [
    mk(['classic-clea', 'Dark Dimension Disciple', '1964', 'Violet-and-magenta Faltine-heritage tunic paired with silver hair and mystic bands.', '#d946ef', 'Flames of Regency', ['Faltine Blood', 'Sorcery', 'Dark Dimension'], 'classic']),
    mk(['sorcerer-supreme-clea', 'Sorcerer Supreme of Earth', '2022', 'Cloak of Levitation and Eye of Agamotto worn as Earth’s uncompromising magical defender.', '#ef4444', 'Vishanti Decree', ['Cloak of Levitation', 'Earth-616', 'Supreme'], 'solar']),
    mk(['warlord-clea', 'Warlord of the Dark Dimension', '2023', 'Armored amethyst battle robes forged to defend her realm from the Blasphemy Cartel.', '#a855f7', 'Faltine Storm', ['Battle Robes', 'Warlord', 'Mystic'], 'armored']),
  ],
  'hela': [
    mk(['classic-hel', 'Goddess of Death', '1964', 'Towering antlered crown, emerald-and-black cloak of Hel, and the Nightsword.', '#10b981', 'Hand of Glory', ['Nightsword', 'Helheim', 'Death Touch'], 'classic']),
    mk(['unmasked-queen', 'Queen of Niffleheim', '2015', 'Shadow-draped obsidian battle armor worn during the War of the Realms.', '#059669', 'Legion of the Dead', ['Necromancy', 'Armored', 'Asgard'], 'symbiote']),
    mk(['black-order-hela', 'Cosmic Consort Plate', '2018', 'Gilded astral-emerald warplate forged during her alliance with Thanos.', '#eab308', 'Soul Harvest', ['Cosmic', 'Gilded', 'Warplate'], 'cosmic']),
  ],
  'blade-wesley': [
    mk(['classic-daywalker', 'Daywalker Trench Coat', '1973', 'Armored matte-black leather trench, silver-edged katana, and UV-tinted shades.', '#ef4444', 'Silver-Edge Flurry', ['Daywalker', 'Katana', 'Vampire Hunter'], 'classic']),
    mk(['tomb-of-dracula', '1970s Green Jacket', '1973', 'Vintage emerald leather coat, bandolier of teakwood stakes, and orange goggles.', '#22c55e', 'Teakwood Barrage', ['1970s', 'Stakes', 'Original'], 'noir']),
    mk(['bloodline-armor', 'Sheriff of Chernobyl', '2021', 'Crimson-lit tactical vampire-nation armor worn while policing Dracula’s territory.', '#dc2626', 'Bloodline Sense', ['Tactical', 'Avengers', 'Armored'], 'armored']),
  ],
  'valkyrie': [
    mk(['classic-brunnhilde', 'Classic Asgardian Valkyrie', '1970', 'Silver breastplate, cobalt cloak, winged horse Aragorn, and enchanted blade Dragonfang.', '#38bdf8', 'Dragonfang Strike', ['Dragonfang', 'Asgard', 'Defenders'], 'classic']),
    mk(['jane-valkyrie', 'Undrjarn All-Weapon', '2019', 'Golden-winged helm and shape-shifting Undrjarn gauntlet forged for the last Valkyrie.', '#eab308', 'Undrjarn Morph', ['All-Weapon', 'Golden Wings', 'Modern'], 'solar']),
    mk(['secret-avengers', 'Secret Avengers Stealth', '2010', 'Darkened midnight-silver covert Asgardian mail for black-ops missions.', '#64748b', 'Valhalla Ambush', ['Covert', 'Asgard Mail', 'Stealth'], 'stealth']),
  ],

  // ---------------- X-MEN & NEW MUTANTS (19) ----------------
  'logan': [
    mk(['classic-yellow', 'Classic Yellow & Blue', '1975', 'Tiger-striped yellow-and-blue spandex, flared cowl, and unbreakable adamantium claws.', '#facc15', 'Berserker Barrage', ['Adamantium', 'Healing Factor', 'X-Men'], 'classic']),
    mk(['brown-and-tan', 'Brown & Tan (Byrne)', '1980', 'Earthy rust-brown and tan stealth costume worn during Logan’s iconic Japan solo saga.', '#b45309', 'Samurai Discipline', ['Japan Saga', 'Fan Favorite', 'Agile'], 'solar']),
    mk(['x-force', 'X-Force Black & Grey', '2008', 'Matte-charcoal and silver black-ops uniform with crimson lenses for wetwork missions.', '#94a3b8', 'Silent Takedown', ['X-Force', 'Stealth', 'Covert'], 'stealth']),
    mk(['weapon-x', 'Weapon X Prototype', '1991', 'Visor-rigged cybernetic sensory helmet and bare adamantium-laced frame from the Facility.', '#ef4444', 'Feral Unleash', ['Origin', 'Cyber-Helm', 'Raw'], 'noir']),
  ],
  'scott-summers': [
    mk(['jim-lee-90s', '90s Blue & Gold Harness', '1991', 'Iconic cobalt bodysuit, golden chest pouches, and ruby-quartz tactical visor.', '#3b82f6', 'Optic Mega-Blast', ['Ruby Quartz', 'Tactician', '90s X-Men'], 'classic']),
    mk(['astonishing', 'Astonishing Slim-Fit', '2004', 'Streamlined navy-and-gold tactical weave engineered by Joss Whedon & John Cassaday.', '#eab308', 'Ricochet Beam', ['Precision', 'Leader', 'Modern'], 'stealth']),
    mk(['phoenix-five', 'Phoenix Five / Revolutionary', '2012', 'Crimson-and-black X-visor uniform worn during Scott’s mutant revolution era.', '#ef4444', 'Unchecked Optic Surge', ['Revolutionary', 'Crimson X', 'Omega'], 'solar']),
  ],
  'jean-grey': [
    mk(['marvel-girl', 'Krakoa Marvel Girl', '1963', 'Emerald tunic, golden mask, and psionic telekinetic aura.', '#22c55e', 'Telekinetic Dome', ['Telepathy', 'Telekinesis', 'Original Five'], 'classic']),
    mk(['phoenix', 'Green & Gold Phoenix', '1976', 'Emerald-and-gold cosmic suit emblazoned with the blazing Phoenix raptor.', '#eab308', 'Phoenix Rebirth', ['Cosmic Fire', 'Omega', 'Iconic'], 'solar']),
    mk(['dark-phoenix', 'Dark Phoenix Crimson', '1980', 'Star-consuming crimson-and-gold manifestation of unchecked cosmic passion.', '#dc2626', 'Star-Eater Nova', ['Dark Phoenix', 'Cosmic', 'Unrestrained'], 'cosmic']),
  ],
  'storm': [
    mk(['classic-cape', 'Classic Black & Gold', '1975', 'Black bodysuit, golden tiara, and sweeping storm-riding cape.', '#facc15', 'Tempest Lightning', ['Weather Goddess', 'Flight', 'X-Men'], 'classic']),
    mk(['mohawk-punk', '80s Punk Mohawk', '1983', 'Studded black leather vest, silver choker, and lightning-bolt mohawk silhouette.', '#94a3b8', 'Knife-Edge Gale', ['Punk Era', 'Leader', 'Fearless'], 'noir']),
    mk(['regent-arakko', 'Regent of Sol (Arakko)', '2021', 'White-and-gold royal cosmic mantle worn as the Omega voice of Planet Arakko.', '#38bdf8', 'Planetary Cyclone', ['Omega Mutant', 'Arakko', 'Cosmic'], 'cosmic']),
  ],
  'magneto': [
    mk(['classic-crimson', 'Classic Crimson & Purple', '1963', 'Telepathy-blocking horned helmet, scarlet armor, and sweeping royal purple cape.', '#dc2626', 'Electromagnetic Storm', ['Metal Control', 'Omega', 'Iconic'], 'classic']),
    mk(['white-krakoa', 'White Quiet Council', '2019', 'Immaculate alabaster-and-silver sovereign armor worn as a founder of Krakoa.', '#e5e7eb', 'Orbital Polarity', ['Krakoa', 'Sovereign', 'Omega'], 'holo']),
    mk(['black-revolution', 'Marvel NOW! Black & White', '2014', 'Stripped-down obsidian tactical armor for lone-wolf mutant defense.', '#64748b', 'Ferrous Shrapnel', ['Stealth', 'Tactical', 'Antihero'], 'stealth']),
  ],
  'charles-xavier': [
    mk(['classic-hoverchair', 'Golden Hoverchair', '1991', 'Tailored professor’s suit and Shi’ar-engineered golden antigravity hoverchair.', '#eab308', 'Cerebro Mind-Link', ['Telepathy', 'Founder', 'Shi’ar Tech'], 'classic']),
    mk(['krakoa-cerebro', 'Krakoa Cerebro Helm', '2019', 'Matte-black tactical bodysuit paired with the portable silver Cerebro-sword helmet.', '#e5e7eb', 'Backup Protocol', ['Cerebro', 'Krakoa', 'Modern'], 'holo']),
    mk(['onslaught-astral', 'Astral Plane Armor', '1996', 'Psionic energy-forged gladiator plate manifested inside mental combat.', '#a855f7', 'Psionic Shockwave', ['Astral', 'Psionic', 'Telepath'], 'cosmic']),
  ],
  'kurt-wagner': [
    mk(['classic-swashbuckler', 'Classic Red & Black', '1975', 'Crimson-and-obsidian acrobatic suit with white gloves, boots, and brimstone BAMF aura.', '#ef4444', 'Brimstone BAMF', ['Teleportation', 'Acrobat', 'X-Men'], 'classic']),
    mk(['excalibur-pirate', 'Swashbuckler Cutlass', '1988', 'High-collared crimson buccaneer tunic and twin fencing sabers from his Excalibur run.', '#dc2626', 'Three-Sword Parry', ['Excalibur', 'Fencing', 'Heroic'], 'solar']),
    mk(['uncanny-spider', 'Uncanny Spider-Man', '2023', 'Red-and-blue Spider-suit gifted by Peter Parker when Kurt swung through New York in disguise.', '#3b82f6', 'Web-BAMF Combo', ['Spider-Suit', 'Stealth', 'Agile'], 'stealth']),
  ],
  'anna-marie': [
    mk(['classic-90s', '90s Green & Yellow Jacket', '1991', 'Cropped brown bomber jacket over emerald-and-gold bodysuit with white skunk-stripe hair.', '#22c55e', 'Power Absorption', ['Flight', 'Super Strength', '90s X-Men'], 'classic']),
    mk(['uncanny-avengers', 'Uncanny Avengers Hood', '2012', 'Sleek white-and-emerald hooded uniform worn as leader of the Avengers Unity Squad.', '#10b981', 'Unity Counter', ['Avengers', 'Hooded', 'Leader'], 'stealth']),
    mk(['savage-land', 'Legacy Green Cloak', '2009', 'Tactical green-and-white scarfed uniform from her era mastering full control of her touch.', '#eab308', 'Controlled Siphon', ['Precision', 'Legacy', 'X-Men'], 'solar']),
  ],
  'wade-wilson': [
    mk(['classic-merc', 'Classic Red & Black', '1991', 'Crimson-and-charcoal mercenary gear loaded with twin katanas, pouches, and fourth-wall energy.', '#ef4444', 'Fourth-Wall Break', ['Healing Factor', 'Katanas', 'Merc'], 'classic']),
    mk(['x-force-wade', 'Uncanny X-Force Grey', '2010', 'Silver-and-black covert assassin gear worn on Wolverine’s secret strike team.', '#94a3b8', 'Silent-ish Ambush', ['X-Force', 'Stealth', 'Covert'], 'stealth']),
    mk(['zenpool', 'Zenpool Axis White', '2014', 'Inverted serene white-and-crimson robes from the AXIS moral inversion event.', '#e5e7eb', 'Inner Peace Parry', ['Zen', 'Inverted', 'Rare'], 'holo']),
  ],
  'emma-frost': [
    mk(['white-queen', 'White Queen Couture', '1980', 'Fur-trimmed alabaster corset, sweeping white cape, and diamond-hard psionic composure.', '#e5e7eb', 'Organic Diamond Form', ['Telepathy', 'Diamond Skin', 'Hellfire'], 'holo']),
    mk(['black-king', 'Black King Revolution', '2013', 'Obsidian-and-silver cut-out tactical couture worn during the mutant revolution.', '#64748b', 'Psychic Shatter', ['Revolution', 'Telepath', 'Bold'], 'stealth']),
    mk(['krakoa-gala', 'Hellfire Gala Diamond', '2021', 'Crystalline faceted couture reflecting pure telepathic dominance across Krakoa.', '#38bdf8', 'Astral Sovereign', ['Krakoa', 'Gala', 'Diamond'], 'cosmic']),
  ],
  'apocalypse': [
    mk(['classic-celestial', 'Celestial Warplate', '1986', 'Blue-and-grey Celestial-engineered biomechanical armor with shape-shifting limbs.', '#3b82f6', 'Molecular Morph', ['Celestial Tech', 'Immortal', 'Omega'], 'armored']),
    mk(['excalibur-krakoa', 'Krakoan Mystic Robes', '2019', 'Gilded emerald-and-obsidian sorcerer-king vestments of En Sabah Nur on Krakoa.', '#10b981', 'External Gate', ['Krakoa', 'Magic', 'Ancient'], 'solar']),
    mk(['age-of-apocalypse', 'Age of Apocalypse Sovereign', '1995', 'Crimson-lit tyrannical warlord plating from Earth-295’s conquered timeline.', '#dc2626', 'Survival of the Fittest', ['Earth-295', 'Conqueror', 'Heavy'], 'symbiote']),
  ],
  'pietro-maximoff': [
    mk(['classic-blue', 'Classic Blue Lightning', '1973', 'Cobalt speedster suit slashed with a silver diagonal lightning bolt.', '#38bdf8', 'Mach-10 Cyclone', ['Super Speed', 'Avenger', 'Classic'], 'classic']),
    mk(['classic-green', 'Brotherhood Green', '1964', 'Original emerald-and-white costume from his debut alongside the Scarlet Witch.', '#22c55e', 'Velocity Blur', ['Original', 'Emerald', 'Agile'], 'stealth']),
    mk(['no-surrender', 'No Surrender Kinetic', '2018', 'Luminous white-and-cyan friction-proof suit built for breaking the light barrier.', '#67e8f9', 'Time-Slip Dash', ['Speed Force-Tier', 'Kinetic', 'Modern'], 'holo']),
  ],
  'piotr-rasputin': [
    mk(['classic-colossus', 'Classic Red & Yellow', '1975', 'Crimson-and-gold sleeveless tunic showcasing Piotr’s organic steel musculature.', '#ef4444', 'Fastball Special', ['Organic Steel', 'X-Men', 'Powerhouse'], 'armored']),
    mk(['juggernaut-colossus', 'Unstoppable Cyttorak', '2011', 'Crimson-studded Juggernaut helm and armor when Piotr became the avatar of Cyttorak.', '#dc2626', 'Unstoppable Momentum', ['Cyttorak', 'Juggernaut', 'Heavy'], 'solar']),
    mk(['x-force-steel', 'Krakoa Forge Vest', '2020', 'Dark-steel tactical vest worn as a quiet protector of Krakoa.', '#94a3b8', 'Titanium Guard', ['Tactical', 'Armored', 'Modern'], 'stealth']),
  ],
  'remy-lebeau': [
    mk(['classic-trench', 'Classic Trench & Armor', '1990', 'Magenta-and-black body armor, head-sock cowl, bo staff, and trademark brown trench coat.', '#ec4899', '52-Card Pickup', ['Kinetic Charge', 'Bo Staff', '90s X-Men'], 'classic']),
    mk(['death-horseman', 'Horseman of Death', '2006', 'Obsidian skin, snow-white hair, and toxic-gas charging armor forged by Apocalypse.', '#64748b', 'Death-Gas Detonation', ['Horseman', 'Dark', 'Lethal'], 'symbiote']),
    mk(['thieves-guild', 'King of Thieves Suit', '2013', 'Sleek New Orleans midnight-black infiltration gear for high-stakes heists.', '#a855f7', 'Ace in the Hole', ['Stealth', 'Thieves Guild', 'Agile'], 'stealth']),
  ],
  'henry-mccoy': [
    mk(['classic-blue', 'Classic Blue & Gold', '1972', 'Blue-furred genius-acrobat in classic X-Men trunks and lab-calibrated utility belt.', '#3b82f6', 'Acrobatic Blitz', ['Genius', 'Agility', 'X-Men'], 'classic']),
    mk(['astonishing-feline', 'Astonishing Lab Coat', '2004', 'White geneticist lab coat over navy X-Men tactical trousers and reading spectacles.', '#e5e7eb', 'Tactical Analysis', ['Scientist', 'Feline Form', 'Modern'], 'holo']),
    mk(['x-force-director', 'X-Force Director', '2020', 'Shadowed Krakoan intelligence uniform from Hank’s ruthless covert-ops tenure.', '#64748b', 'Black-Ops Protocol', ['Covert', 'Krakoa', 'Stealth'], 'noir']),
  ],
  'mister-sinister': [
    mk(['classic-cape', 'Classic Ribbed Cape', '1987', 'Alabaster skin, crimson diamond forehead mark, and iconic shredded navy-and-red cape.', '#ef4444', 'Genetic Splicing', ['Cloning', 'Immortal', 'Telepathy'], 'classic']),
    mk(['krakoa-gala-sinister', 'Quiet Council Couture', '2019', 'Extravagant crimson-and-black high-collared cape engineered for Krakoan politics.', '#dc2626', 'Chimera Protocol', ['Krakoa', 'Flamboyant', 'Genius'], 'solar']),
    mk(['dominion-sinister', 'Sins of Sinister Dominion', '2023', 'Star-spangled cosmic diamond carapace worn across a thousand-year Sinister timeline.', '#a855f7', 'Diamond Dominion', ['Cosmic', 'Timeline', 'Apex'], 'cosmic']),
  ],
  'kitty-pryde': [
    mk(['classic-sprite', 'Classic Blue & Gold', '1980', 'Classic X-Men training uniform paired with her purple alien dragon companion Lockheed.', '#facc15', 'Molecular Phase', ['Intangibility', 'Lockheed', 'X-Men'], 'classic']),
    mk(['red-queen', 'Captain Kate (Marauders)', '2019', 'Crimson pirate coat, knuckle tattoos, and gold-trimmed Marauders captain boots.', '#ef4444', 'Phase-Cutlass Strike', ['Marauders', 'Pirate', 'Krakoa'], 'solar']),
    mk(['shadowkat-ninja', 'Shadowkat Ninja', '2023', 'Matte-black shinobi stealth weave trained by Ogun for silent Krakoan resistance.', '#64748b', 'Phantom Assassination', ['Ninja', 'Stealth', 'Katana'], 'stealth']),
  ],
  'sunspot': [
    mk(['classic-new-mutants', 'New Mutants Black & Gold', '1982', 'Classic Xavier school black-and-yellow uniform crackling with pitch-black solar plasma.', '#facc15', 'Solar Flare Slam', ['Solar Absorption', 'Strength', 'New Mutants'], 'classic']),
    mk(['aim-director', 'Citizen V / A.I.M. Suit', '2015', 'Tailored billionaire-executive crimson-and-white suit worn while running Avengers Idea Mechanics.', '#ef4444', 'Thermal Overdrive', ['A.I.M. Boss', 'Avenger', 'Tactical'], 'solar']),
    mk(['solar-form', 'Full Solar Plasma Form', '2021', 'Pure obsidian-and-corona starfire state radiating Arakko-level thermal blasts.', '#f97316', 'Corona Nova', ['Pure Energy', 'Flight', 'Cosmic'], 'cosmic']),
  ],
  'magik': [
    mk(['classic-limbo', 'Classic Soulsword', '1983', 'Black-and-gold New Mutants uniform with her glowing silver eldritch armor arm and Soulsword.', '#facc15', 'Stepping Disc Portal', ['Soulsword', 'Teleportation', 'Limbo'], 'classic']),
    mk(['darkchylde', 'Darkchylde of Limbo', '1984', 'Demonic horned ruler of Limbo wreathed in crimson hellfire and eldritch runes.', '#dc2626', 'Limbo Unchained', ['Demon Queen', 'Eldritch', 'Raw'], 'solar']),
    mk(['krakoa-gold', 'Golden Eldritch Armor', '2022', 'Reforged radiant gold battle-plate and oversized broadsword from her reign in Krakoa.', '#eab308', 'Eldritch Cleave', ['Gold Armor', 'Captain', 'Mystic'], 'armored']),
  ],

  // ---------------- FANTASTIC FOUR (8) ----------------
  'reed-richards': [
    mk(['classic-ff', 'Classic Unstable-Molecule Blue', '1961', 'Iconic cobalt-blue Fantastic Four jumpsuit engineered to stretch with Reed’s elastic body.', '#3b82f6', 'Elastic Containment', ['Unstable Molecules', 'Genius', 'FF'], 'classic']),
    mk(['future-foundation-reed', 'Future Foundation White', '2011', 'Hexagonal white-and-black high-tech uniform built for solving everything.', '#e5e7eb', 'Bridge Multiverse Scan', ['FF White', 'Inventor', 'Modern'], 'holo']),
    mk(['maker-helm', 'Council of Reeds Lab Armor', '2009', 'Silver-accented dimensional explorer suit built for crossing the Multiverse Bridge.', '#38bdf8', 'Quantum Tether', ['Multiverse', 'Explorer', 'Tech'], 'cosmic']),
  ],
  'susan-storm': [
    mk(['classic-invisible', 'Classic FF Blue', '1961', 'Cobalt unstable-molecule uniform capable of turning completely invisible alongside Sue.', '#38bdf8', 'Psionic Force Dome', ['Invisibility', 'Force Fields', 'FF'], 'classic']),
    mk(['malice-stealth', 'Stealth Refraction Suit', '1993', 'Deep-indigo and white refractive uniform amplifying her offensive force-field constructs.', '#6366f1', 'Refraction Blade', ['Force Construct', 'Stealth', 'Tactical'], 'stealth']),
    mk(['future-foundation-sue', 'Future Foundation White', '2011', 'Pristine white-and-black hexagonal suit worn as protector of the Baxter Building.', '#e5e7eb', 'Invisible Fortress', ['FF White', 'Defense', 'Modern'], 'holo']),
  ],
  'johnny-storm': [
    mk(['classic-torch', 'Classic Flame-On Blue', '1961', 'Fireproof cobalt unstable-molecule suit engineered to withstand supernova plasma temperatures.', '#f97316', 'Supernova Burst', ['Pyrokinesis', 'Flight', 'FF'], 'classic']),
    mk(['classic-red-torch', '1970s Red & Black', '1978', 'Retro crimson-and-obsidian jumpsuit highlighting Johnny’s blazing silhouette.', '#ef4444', 'Flame Tornado', ['Retro', 'Plasma', 'Iconic'], 'solar']),
    mk(['cosmic-rod', 'Annihilation Wave Flame', '2011', 'White-hot cosmic-flame form commanding the Negative Zone’s Cosmic Control Rod.', '#facc15', 'Negative Zone Nova', ['Cosmic Flame', 'Unleashed', 'Heroic'], 'cosmic']),
  ],
  'ben-grimm': [
    mk(['classic-thing', 'Classic Blue Trunks', '1961', 'Unstable-molecule cobalt trunks showcasing Ben’s orange rocky hide — It’s Clobberin’ Time.', '#f97316', 'Clobberin’ Shockwave', ['Super Strength', 'Rock Hide', 'FF'], 'classic']),
    mk(['ff-bodysuit', 'Future Foundation White', '2011', 'Full white-and-black hexagonal containment suit for deep-space FF missions.', '#e5e7eb', 'Tectonic Slam', ['FF White', 'Space-Ready', 'Modern'], 'holo']),
    mk(['fear-itself', 'Angrir Breaker of Souls', '2011', 'Asgardian Uru-armored form wielding the enchanted hammer of Angrir.', '#38bdf8', 'Uru Tremor', ['Asgardian', 'Armored', 'Powerhouse'], 'armored']),
  ],
  'victor-von-doom': [
    mk(['classic-doom', 'Classic Latverian Armor', '1962', 'Titanium-alloy battle plate, riveted iron mask, and emerald sorcerer’s cloak.', '#22c55e', 'Ovoid Mind-Arc', ['Science & Sorcery', 'Titanium', 'Monarch'], 'armored']),
    mk(['god-emperor-doom', 'God Emperor Doom', '2015', 'Pure white-and-gold Battleworld vestments channeling the omnipotent power of the Beyonders.', '#e5e7eb', 'Battleworld Decree', ['Secret Wars', 'White Cloak', 'Omnipotent'], 'holo']),
    mk(['infamous-iron-man', 'Infamous Iron Man', '2016', 'Sleek chrome-silver Stark-derived armor draped with Doom’s iconic green hood.', '#38bdf8', 'Arc-Mystic Repulsor', ['Stark Tech', 'Antihero', 'Chrome'], 'stealth']),
  ],
  'valeria-richards': [
    mk(['ff-valeria', 'Future Foundation Prodigy', '2011', 'White-and-black unstable-molecule explorer uniform with holographic wrist-lab.', '#e5e7eb', 'Quantum Calculation', ['Super Genius', 'FF White', 'Prodigy'], 'holo']),
    mk(['brainstorm', 'Brainstorm Cobalt Suit', '2018', 'Modern blue-and-black Fantastic Four uniform worn during her multiverse voyages.', '#3b82f6', 'Dimensional Shortcut', ['Multiverse', 'Explorer', 'FF'], 'classic']),
    mk(['latveria-heir', 'Latverian Envoy Cloak', '2014', 'Emerald-trimmed diplomatic cape gifted by her godfather, Victor von Doom.', '#22c55e', 'Doom-Tech Override', ['Latveria', 'Tech', 'Diplomat'], 'stealth']),
  ],
  'franklin-richards': [
    mk(['powerhouse', 'Powerhouse FF Blue', '2018', 'Cobalt-and-black Fantastic Four uniform radiating pocket-universe cosmic energy.', '#3b82f6', 'Pocket Universe', ['Reality Warper', 'FF', 'Cosmic'], 'classic']),
    mk(['future-foundation-franklin', 'Future Foundation White', '2011', 'White-and-black unstable-molecule suit worn while creating miniature galaxies.', '#e5e7eb', 'Genesis Spark', ['FF White', 'Creation', 'Omega'], 'holo']),
    mk(['herald-galactus', 'Adult Cosmic Sovereign', '2012', 'Starfield-etched blue-and-black celestial attire commanding Galactus as his herald.', '#60a5fa', 'Celestial Decree', ['Future Self', 'Galactus', 'Cosmic'], 'cosmic']),
  ],
  'namor': [
    mk(['classic-atlantis', 'Classic Scaled Trunks', '1939', 'Emerald Atlantean scale-mail trunks, winged ankles, and golden trident of Neptune.', '#22c55e', 'Tidal Surge', ['Atlantean', 'Flight', 'Classic'], 'classic']),
    mk(['black-vest', 'Sovereign Black & Gold', '2012', 'Regal high-collared black-and-gold Atlantean royal vest worn on the Illuminati & Cabal.', '#eab308', 'Trident Imperius Rex', ['Illuminati', 'Royal', 'Tactical'], 'stealth']),
    mk(['phoenix-namor', 'Phoenix Five Armor', '2012', 'Crimson-and-gold cosmic flame warplate forged during Avengers vs. X-Men.', '#ef4444', 'Boiling Sea Nova', ['Phoenix Force', 'Cosmic', 'Powerhouse'], 'solar']),
  ],

  // ---------------- STREET-LEVEL (12) ----------------
  'matt-murdock': [
    mk(['classic-red', 'Classic Crimson Devil', '1965', 'Deep-red horned cowl, double-D chest emblem, and multi-function billy club.', '#dc2626', 'Radar Sense Parry', ['Radar Sense', 'Billy Club', 'Hell’s Kitchen'], 'classic']),
    mk(['original-yellow', '1964 Yellow & Crimson', '1964', 'Original boxing-robe-inspired golden yellow and dark-red debut suit.', '#eab308', 'Battlin’ Jack Combo', ['1964 Origin', 'Retro', 'Acrobat'], 'solar']),
    mk(['shadowland', 'Back in Black / Shadowland', '2016', 'Matte-black ninja-wrapped combat suit with crimson hand wraps and horned mask.', '#64748b', 'Shadow Ambush', ['Stealth', 'Hand Wraps', 'Dark'], 'stealth']),
    mk(['armored-dd', '90s Armored Daredevil', '1993', 'Reinforced black-and-silver bio-mimetic plating built for surviving heavy firepower.', '#94a3b8', 'Kinetic Guard', ['Armored', '90s', 'Heavy'], 'armored']),
  ],
  'frank-castle': [
    mk(['classic-skull', 'Classic White Skull', '1974', 'Kevlar matte-black bodysuit emblazoned with the stark white death’s-head skull.', '#e5e7eb', 'Tactical Suppression', ['Kevlar', 'Arsenal', 'Vigilante'], 'classic']),
    mk(['max-trench', 'MAX Noir Trench', '2004', 'Weathered black leather duster over faded skull-tee for brutal street-level wars.', '#64748b', 'Point-Blank Grit', ['Noir', 'Street', 'Relentless'], 'noir']),
    mk(['war-machine-frank', 'War Machine Punisher', '2017', 'Stolen Stark War Machine exo-armor painted with the Punisher skull and shoulder cannons.', '#94a3b8', 'Shoulder Gatling Barrage', ['Stark Armor', 'Heavy Firepower', 'Armored'], 'armored']),
  ],
  'marc-spector': [
    mk(['classic-moon', 'Classic Silver & White', '1975', 'Jet-white hooded cape designed so his enemies see him coming in the dark, armed with crescent darts.', '#e5e7eb', 'Crescent Dart Volley', ['Khonshu', 'Carbonadium', 'Vigilante'], 'classic']),
    mk(['mr-knight', 'Mr. Knight Three-Piece', '2014', 'Immaculate white three-piece bespoke suit and crescent-marked mask for urban detective work.', '#f8fafc', 'Baton Counter', ['Detective', 'Bespoke', 'Modern'], 'holo']),
    mk(['black-and-white', 'Armored Stealth Crescent', '2014', 'Black-and-white bone-plated carbonadium armor forged to battle ghosts and street syndicates.', '#94a3b8', 'Ghost-Strike', ['Bone Armor', 'Stealth', 'Tactical'], 'noir']),
  ],
  'jessica-jones': [
    mk(['alias-jacket', 'Alias Investigations Jacket', '2001', 'Distressed black leather jacket, faded denim, and private-investigator grit.', '#6366f1', 'No-Nonsense Haymaker', ['Detective', 'Super Strength', 'Street'], 'classic']),
    mk(['jewel', 'Jewel Classic Heroine', '2001', 'White-and-cobalt cape and domino mask from Jessica’s bright early superhero days.', '#38bdf8', 'Skyline Leap', ['Origin', 'Flight', 'Heroic'], 'holo']),
    mk(['knightress', 'Knightress Armored', '2003', 'Reinforced midnight-blue vigilante armor worn briefly after leaving the Jewel identity.', '#475569', 'Heavy Block', ['Armored', 'Vigilante', 'Dark'], 'stealth']),
  ],
  'norman-osborn': [
    mk(['classic-goblin', 'Classic Green Goblin', '1964', 'Purple tunic, emerald chainmail scales, goblin glider, and pumpkin bomb satchel.', '#22c55e', 'Pumpkin Bomb Barrage', ['Goblin Glider', 'Formula', 'Iconic'], 'classic']),
    mk(['iron-patriot', 'Iron Patriot Armor', '2009', 'Star-spangled red, white, and blue Stark armor worn while leading the Dark Avengers.', '#ef4444', 'Dark Reign Unibeam', ['Stark Armor', 'Dark Avengers', 'Armored'], 'armored']),
    mk(['red-goblin', 'Red Goblin (Carnage)', '2018', 'Crimson symbiote-bonded Goblin form immune to fire and sonics with flaming cinders.', '#dc2626', 'Carnage Bomb', ['Symbiote', 'Pyro-Immune', 'Apex'], 'symbiote']),
  ],
  'wilson-fisk': [
    mk(['classic-white', 'Classic White Double-Breasted', '1967', 'Immaculate white bespoke suit, purple ascot, and diamond-topped laser obliterator cane.', '#e5e7eb', 'Obliterator Cane', ['Underworld Boss', 'Pure Muscle', 'Iconic'], 'classic']),
    mk(['mayor-fisk', 'Mayor of New York', '2017', 'Charcoal pinstripe tailored suit worn while ruling New York City legally from City Hall.', '#64748b', 'Executive Clamp', ['Political', 'Noir', 'Tactical'], 'noir']),
    mk(['devils-reign', 'Devil’s Reign Crimson', '2021', 'Black-and-crimson underworld sovereign coat worn during his war on costumed heroes.', '#dc2626', 'Crushing Bearhug', ['Warlord', 'Heavy', 'Dark'], 'symbiote']),
  ],
  'danny-rand': [
    mk(['classic-kunlun', 'Classic Green & Gold', '1974', 'High-collared emerald martial arts tunic, golden dragon chest mark, and yellow sash.', '#22c55e', 'Iron Fist Chi Strike', ['Chi Mastery', 'K’un-Lun', 'Martial Arts'], 'classic']),
    mk(['immortal-white', 'White & Gold Immortal', '2011', 'White-and-gold ceremonial chi-amplifying uniform worn with the New Avengers.', '#facc15', 'Dragon’s Breath', ['Ceremonial', 'Avengers', 'Radiant'], 'solar']),
    mk(['street-tracksuit', 'Harlem Tracksuit', '2014', 'Stripped-down black-and-gold street fighting attire for Heroes for Hire missions.', '#eab308', 'Hypnotic Fist', ['Street', 'Agile', 'Modern'], 'stealth']),
  ],
  'elektra-natchios': [
    mk(['classic-crimson', 'Classic Crimson Assassin', '1981', 'Flowing scarlet bandana, crimson martial wraps, and twin forged steel sai.', '#dc2626', 'Twin Sai Blitz', ['Master Assassin', 'Sai', 'Iconic'], 'classic']),
    mk(['daredevil-elektra', 'Woman Without Fear', '2020', 'Horned crimson-and-black Daredevil mantle, hooded scarf, and twin billy-sai.', '#ef4444', 'Devil’s Sai Combo', ['Daredevil Mantle', 'Hell’s Kitchen', 'Heroic'], 'stealth']),
    mk(['hand-white', 'White Purity Robes', '1994', 'Alabaster-and-gold ceremonial shinobi robes worn after her resurrection and purification.', '#e5e7eb', 'Silent Mind Strike', ['Shinobi', 'Purified', 'Agile'], 'holo']),
  ],
  'shang-chi': [
    mk(['classic-red-black', 'Classic Kung Fu Gi', '1973', 'Crimson martial-arts trousers and wristbands honed across every fighting style on Earth.', '#ef4444', 'Ten Rings Chi Flow', ['Master of Kung Fu', 'Chi', 'Classic'], 'classic']),
    mk(['avengers-tactical', 'Avengers Tactical Suit', '2012', 'Reinforced crimson-and-black Tony Stark espionage gear with energy-charging gauntlets.', '#dc2626', 'Kinetic Gauntlet', ['Avengers', 'Tactical', 'Modern'], 'armored']),
    mk(['ten-rings-sovereign', 'Master of the Ten Rings', '2022', 'Gilded crimson-and-obsidian celestial martial regalia orbiting with the mystical Ten Rings.', '#f59e0b', 'Celestial Ring Storm', ['Ten Rings', 'Mystic', 'Sovereign'], 'solar']),
  ],
  'carnage': [
    mk(['classic-carnage', 'Classic Crimson Symbiote', '1992', 'Jagged black-veined scarlet symbiote shaping razor axes, tendrils, and lethal spikes.', '#dc2626', 'Tendril Storm', ['Symbiote', 'Shape-Blade', 'Chaotic'], 'symbiote']),
    mk(['absolute-carnage', 'Dark Carnage (Knull)', '2019', 'Skeletal spiral-crested crimson-and-bone symbiote empowered by the god Knull.', '#991b1b', 'Codex Harvest', ['Knull Spiral', 'Apex', 'Horror'], 'noir']),
    mk(['all-blood', 'God-Butcher Necrosword', '2023', 'Abyssal gold-and-crimson symbiote forged into a god-slaying dark spear.', '#f59e0b', 'All-Blood Cleave', ['Cosmic', 'God-Slayer', 'Symbiote'], 'cosmic']),
  ],
  'venom': [
    mk(['classic-venom', 'Classic Lethal Protector', '1988', 'Massive obsidian symbiote frame with stark white spider emblem and organic webbing.', '#18181b', 'Symbiote Smash', ['Symbiote', 'Lethal Protector', 'Iconic'], 'symbiote']),
    mk(['agent-venom', 'Agent Venom Tactical', '2011', 'Armored matte-black military-grade symbiote gear with shoulder pads and heavy sidearms.', '#64748b', 'Multi-Gun Tendrils', ['Tactical', 'Stealth', 'Armored'], 'stealth']),
    mk(['king-in-black', 'King in Black (Enigma)', '2021', 'Cosmic starlight-infused symbiote wielding the combined axe of Silver Surfer & Mjolnir.', '#38bdf8', 'Enigma Force Cleave', ['King in Black', 'Cosmic', 'God-Tier'], 'cosmic']),
  ],
  'black-cat': [
    mk(['classic-fur', 'Classic Fur-Trimmed Catsuit', '1979', 'Sleek matte-black catsuit with white faux-fur collar, cuffs, and grappling-claw gloves.', '#e5e7eb', 'Bad Luck Hex', ['Probability Hex', 'Master Thief', 'Iconic'], 'classic']),
    mk(['queenpin', 'Queenpin Tactical', '2014', 'Reinforced midnight-leather underworld boss coat with high-tech visor lenses.', '#94a3b8', 'Heist Overclock', ['Underworld', 'Tech', 'Stealth'], 'stealth']),
    mk(['iron-cat', 'Iron Cat Armor', '2022', 'Stolen Stark-engineered black-and-silver feline exo-armor with repulsor claws.', '#38bdf8', 'Repulsor Claws', ['Stark Tech', 'Armored', 'Modern'], 'armored']),
  ],

  // ---------------- COSMIC, GUARDIANS, INHUMANS, ETERNALS, YOUNG AVENGERS (34) ----------------
  'norrin-radd': [
    mk(['classic-silver', 'Classic Cosmic Chrome', '1966', 'Liquid-silver indestructible skin and molecular-linked cosmic surfboard.', '#cbd5e1', 'Power Cosmic Wave', ['Power Cosmic', 'FTL Flight', 'Iconic'], 'holo']),
    mk(['surfer-black', 'Silver Surfer: Black', '2019', 'Obsidian void-stained cosmic form forged while fighting Knull at the dawn of creation.', '#64748b', 'Starlight Genesis', ['Void-Tempered', 'Cosmic', 'Dark'], 'symbiote']),
    mk(['savage-surfer', 'Savage Surfer of Sakaar', '2006', 'Obedience-disk gladiator harness worn in the arenas of Planet Hulk.', '#f59e0b', 'Arena Nova', ['Sakaar', 'Gladiator', 'Armored'], 'armored']),
  ],
  'galactus': [
    mk(['classic-devourer', 'Classic Devourer of Worlds', '1966', 'Towering violet-and-cobalt cosmic armor channeling the boundless Power Cosmic.', '#a855f7', 'Ultimate Nullifier', ['Cosmic Entity', 'Power Cosmic', 'Iconic'], 'cosmic']),
    mk(['lifebringer', 'Galactus the Lifebringer', '2015', 'Radiant golden-and-cobalt cosmic regalia after being transformed from destroyer to creator.', '#eab308', 'World Seed', ['Lifebringer', 'Golden', 'Ultimates'], 'solar']),
    mk(['hunger-form', 'Starving Void Shell', '2020', 'Crackling crimson-violet energy form on the brink of consuming a world.', '#ec4899', 'Planetary Siphon', ['Unleashed', 'Cosmic', 'Apex'], 'symbiote']),
  ],
  'thanos': [
    mk(['classic-titan', 'Classic Blue & Gold Armor', '1973', 'Ribbed cobalt-and-gold Eternal warplate engineered to withstand Odin and Galactus.', '#eab308', 'Infinity Snap', ['Eternal-Deviant', 'Cosmic', 'Iconic'], 'classic']),
    mk(['infinity-gauntlet', 'Infinity Gauntlet Sovereign', '1991', 'Gilded cosmic armor blazing with all six Infinity Gems across the left gauntlet.', '#f59e0b', 'Six-Gem Omnipotence', ['Infinity Gems', 'Cosmic', 'Apex'], 'solar']),
    mk(['king-thanos', 'King Thanos (End of Time)', '2018', 'Weathered black-and-bronze warlord cloak worn at the heat death of the universe.', '#78716c', 'Twilight Cleave', ['Future King', 'Dark', 'Heavy'], 'noir']),
  ],
  'richard-rider': [
    mk(['classic-nova', 'Classic Nova Centurion', '1976', 'Gold-domed Xandarian helmet, cobalt-and-gold uniform, and gravimetric flight.', '#facc15', 'Gravimetric Beam', ['Nova Force', 'Xandar', 'Classic'], 'classic']),
    mk(['nova-prime', 'Annihilation Nova Prime', '2006', 'Full-plate golden-and-navy Centurion armor housing the entire Xandarian Worldmind.', '#3b82f6', 'Worldmind Overdrive', ['Full Nova Force', 'Armored', 'Cosmic'], 'armored']),
    mk(['cancerverse-ops', 'Guardians Deep-Space', '2020', 'Reinforced midnight-blue tactical armor built for deep-sector rescues.', '#38bdf8', 'Stargate Jump', ['Deep Space', 'Stealth', 'Modern'], 'stealth']),
  ],
  'ronan-accuser': [
    mk(['classic-accuser', 'Supreme Accuser Green', '1967', 'Emerald-and-black Kree armored hood and the gravity-warping Universal Weapon.', '#22c55e', 'Universal Weapon Blast', ['Kree Empire', 'Armored', 'Classic'], 'armored']),
    mk(['annihilators', 'Annihilators Warplate', '2011', 'Reinforced emerald-and-silver cosmic vanguard armor fighting alongside Silver Surfer & Beta Ray Bill.', '#10b981', 'Kree Judgment', ['Annihilators', 'Cosmic', 'Vanguard'], 'cosmic']),
    mk(['black-vortex', 'Black Vortex Empowered', '2015', 'Luminous celestial emerald armor supercharged by the ancient Black Vortex mirror.', '#34d399', 'Vortex Smash', ['Cosmic Surge', 'Radiant', 'Apex'], 'solar']),
  ],
  'annihilus': [
    mk(['classic-negative', 'Lord of the Negative Zone', '1968', 'Chitinous emerald-and-violet insectoid exoskeleton powered by the Cosmic Control Rod.', '#22c55e', 'Cosmic Control Blast', ['Negative Zone', 'Exoskeleton', 'Classic'], 'classic']),
    mk(['annihilation-wave', 'Annihilation Wave Armor', '2006', 'Reinforced crimson-and-gold warlord carapace commanding a galaxy-spanning insectoid armada.', '#ef4444', 'Swarm Overrun', ['Armored', 'Warlord', 'Cosmic'], 'armored']),
    mk(['quantum-bands', 'Quantum-Band Overlord', '2006', 'Radiant golden-energy form after seizing Quasar’s Quantum Bands.', '#facc15', 'Quantum Construct', ['Quantum Bands', 'Cosmic', 'Apex'], 'solar']),
  ],
  'knull': [
    mk(['classic-knull', 'King in Black Armor', '2018', 'Obsidian symbiote dragon-plate emblazoned with the crimson Knull emblem and All-Black Necrosword.', '#dc2626', 'All-Black Necrosword', ['Abyssal God', 'Symbiote', 'Apex'], 'symbiote']),
    mk(['celestial-slayer', 'Dawn of Creation Abyss', '2018', 'Raw living-shadow primordial form forged before the first light of the universe.', '#991b1b', 'Living Abyss', ['Primordial', 'Void', 'Dark'], 'noir']),
    mk(['symbiote-dragon', 'Hive Sovereign', '2020', 'Crimson-veined cosmic warplate commanding Grendel symbiote dragons across Earth.', '#ef4444', 'Dragon Hive Call', ['Cosmic', 'Armored', 'Hive'], 'cosmic']),
  ],
  'ego': [
    mk(['classic-planet', 'Living Planet Surface', '1966', 'Violet-and-crimson planetary biosphere capable of reshaping continents into weapons.', '#a855f7', 'Planetary Tectonic Shift', ['Living Planet', 'Cosmic', 'Classic'], 'cosmic']),
    mk(['avatar-form', 'Humanoid Psionic Avatar', '2017', 'Golden-bearded cosmic projection manifested to converse with mortals.', '#eab308', 'Psionic Projection', ['Avatar', 'Cosmic', 'Solar'], 'solar']),
    mk(['black-galaxy', 'Black Galaxy Bio-Shell', '1990', 'Dark-matter armored planetary crust traversing the Black Galaxy.', '#64748b', 'Gravity Well', ['Deep Space', 'Dark', 'Armored'], 'symbiote']),
  ],
  'uatu': [
    mk(['classic-watcher', 'Classic Blue & Gold Toga', '1963', 'Luminous cobalt-and-gold Watchers’ vestments worn at his Blue Area of the Moon citadel.', '#3b82f6', 'Omniscient Gaze', ['Moon Citadel', 'Watcher', 'Classic'], 'classic']),
    mk(['unseen-cloak', 'Cosmic Chronicler', '2021', 'Starfield-woven astral mantle observing branching timelines across the Multiverse.', '#60a5fa', 'Timeline Prism', ['Multiverse', 'Astral', 'Cosmic'], 'cosmic']),
    mk(['battle-watcher', 'Armored Oath-Breaker', '1972', 'Golden celestial energy-plate manifested on the rare occasions Uatu intervenes.', '#eab308', 'Cosmic Intervention', ['Radiant', 'Rare', 'Apex'], 'solar']),
  ],
  'adam-warlock': [
    mk(['classic-warlock', 'Classic Red & Black', '1972', 'Crimson-and-obsidian cosmic tunic, golden Soul Gem brow, and sweeping scarlet cape.', '#ef4444', 'Soul Gem Dominion', ['Soul Gem', 'Quantum Magic', 'Classic'], 'classic']),
    mk(['infinity-watch', 'Infinity Watch Sovereign', '1992', 'Crimson-and-gold starburst mantle worn while guarding the Infinity Gems.', '#f59e0b', 'Karmic Blast', ['Infinity Watch', 'Cosmic', 'Radiant'], 'solar']),
    mk(['magus-form', 'The Magus (Dark Future)', '1975', 'Violet-and-gold tyrannical cosmic form of Adam’s Universal Church of Truth future.', '#a855f7', 'Dark Quantum Surge', ['Magus', 'Dark', 'Cosmic'], 'cosmic']),
  ],
  'peter-quill': [
    mk(['classic-starlord', 'Annihilation Conquest Uniform', '2008', 'Navy-and-red Kree-tactical coat, helmeted visor, and dual Element Guns.', '#ef4444', 'Element Gun Barrage', ['Element Guns', 'Tactician', 'Guardians'], 'classic']),
    mk(['outlaw-trench', 'Outlaw Crimson Duster', '2014', 'Weathered burgundy space-leather coat, jet boots, and helmet-comm visor.', '#dc2626', 'Jet-Boot Ambush', ['Outlaw', 'Flight', 'Modern'], 'stealth']),
    mk(['master-of-the-sun', 'Master of the Sun', '2020', 'Gilded Morinus-forged solar attire channeling the cosmic power of the Sun.', '#facc15', 'Solar Element Nova', ['Cosmic', 'Radiant', 'Sovereign'], 'solar']),
  ],
  'gamora': [
    mk(['classic-assassin', 'Deadliest Woman in the Galaxy', '1975', 'Emerald skin, obsidian-and-gold tactical combat mesh, and the sword Godslayer.', '#22c55e', 'Godslayer Cleave', ['Assassin', 'Godslayer', 'Guardians'], 'classic']),
    mk(['white-armor', 'All-New White Armor', '2013', 'Sleek alabaster-and-obsidian cosmic battle plate built for frontline skirmishes.', '#e5e7eb', 'Tactical Counter', ['Armored', 'Modern', 'Agile'], 'armored']),
    mk(['requiem', 'Requiem (Infinity Wars)', '2018', 'Hooded crimson-and-gold cloak and dual-edged soul blade worn during Infinity Wars.', '#eab308', 'Soul-Stone Fold', ['Requiem', 'Mystic', 'Dark'], 'solar']),
  ],
  'rocket-raccoon': [
    mk(['classic-guardians', 'Blue & Red Guardians Tactical', '2008', 'Kree-issued cobalt-and-crimson tactical harness loaded with oversized plasma cannons.', '#38bdf8', 'Hadron Enforcer', ['Heavy Weapons', 'Tactician', 'Guardians'], 'classic']),
    mk(['halfworld-ranger', 'Halfworld Ranger Gear', '1985', 'Vintage emerald-and-tan ranger vest and rocket-skates from his Keystone Quadrant days.', '#22c55e', 'Rocket-Skate Blitz', ['Halfworld', 'Retro', 'Agile'], 'solar']),
    mk(['stealth-demolition', 'Black-Ops Demolition Rig', '2019', 'Matte-charcoal bomb-tech harness with targeting monocle and micro-grenades.', '#64748b', 'Cluster Detonation', ['Explosives', 'Stealth', 'Tech'], 'stealth']),
  ],
  'groot': [
    mk(['classic-flora', 'Flora Colossus Classic', '2008', 'Towering living-wood frame capable of regenerating from a single splinter.', '#84cc16', 'Root Entangle', ['Regeneration', 'Flora', 'Guardians'], 'classic']),
    mk(['king-groot', 'Monarch of Planet X', '1960', 'Crowned colossal bark-plate form from Groot’s regal origins on Planet X.', '#eab308', 'Spore Storm', ['Monarch', 'Colossal', 'Armored'], 'solar']),
    mk(['grootfall', 'Grootfall Cosmic Bloom', '2023', 'Bioluminescent cosmic-wood form radiating starlight spores across the galaxy.', '#38bdf8', 'Cosmic Bloom', ['Starlight', 'Cosmic', 'Modern'], 'cosmic']),
  ],
  'drax': [
    mk(['modern-destroyer', 'Annihilation Twin Blades', '2006', 'Scarlet-tattooed emerald frame armed with twin curved combat knives built to slay Thanos.', '#ef4444', 'Destroyer Frenzy', ['Twin Blades', 'Relentless', 'Guardians'], 'classic']),
    mk(['classic-cape', 'Classic Purple Cape', '1973', 'Original cosmic-powerhouse violet cape and energy-blasting gauntlets.', '#a855f7', 'Cosmic Aura Blast', ['1970s', 'Cosmic', 'Flight'], 'cosmic']),
    mk(['arthur-monk', 'Keeper of the Soul', '2018', 'Minimalist weathered combat wraps worn during his meditative Guardian era.', '#64748b', 'Focused Cleave', ['Disciplined', 'Stealth', 'Modern'], 'noir']),
  ],
  'black-bolt': [
    mk(['classic-attilan', 'Classic Tuning-Fork Mask', '1965', 'Midnight-black electron-harnessing suit, silver tuning-fork antenna, and underarm glider fins.', '#38bdf8', 'Quasi-Sonic Whisper', ['Sonic Voice', 'Electron Control', 'Attilan'], 'classic']),
    mk(['universal-inhuman', 'King of the Universal Inhumans', '2011', 'Gilded royal Attilan battle-mantle worn while commanding the Kree & Inhuman fleets.', '#eab308', 'Sovereign Shockwave', ['Royal', 'Cosmic', 'Armored'], 'solar']),
    mk(['midnight-prisoner', 'Midnight King Coat', '2017', 'Weathered dark-indigo exile coat worn during his escape from the deep-space prison.', '#64748b', 'Electron Punch', ['Exile', 'Stealth', 'Gritty'], 'noir']),
  ],
  'namora': [
    mk(['classic-atlantean', 'Classic Atlantean Swim-Mail', '1947', 'Cobalt-and-gold Atlantean royal combat gear built for deep-sea speed and aerial flight.', '#38bdf8', 'Abyssal Dive', ['Atlantean', 'Flight', 'Agents of Atlas'], 'classic']),
    mk(['agents-of-atlas', 'Agents of Atlas Tactical', '2006', 'Streamlined sea-green and obsidian combat weave worn alongside Jimmy Woo’s Atlas team.', '#10b981', 'Trident Strike', ['Atlas', 'Tactical', 'Modern'], 'stealth']),
    mk(['war-queen', 'Sovereign Sea-Plate', '2010', 'Reinforced golden-coral Atlantean warplate forged for surface-world conflicts.', '#eab308', 'Tidal Breaker', ['Armored', 'Royal', 'Powerhouse'], 'armored']),
  ],
  'sersi': [
    mk(['classic-eternal', 'Classic Emerald Eternal', '1976', 'Sleek emerald-and-gold cosmic bodysuit channeling molecular transmutation.', '#22c55e', 'Molecular Transmute', ['Eternal', 'Transmutation', 'Avenger'], 'classic']),
    mk(['avengers-crimson', '90s Crimson Avengers Jacket', '1990', 'Bold red-and-black bomber jacket over metallic bodysuit from her iconic Avengers run.', '#ef4444', 'Matter Resculpt', ['90s Avengers', 'Bold', 'Iconic'], 'solar']),
    mk(['uni-mind', 'Celestial Uni-Mind Form', '2021', 'Geometric gold-and-starlight Celestial circuit robes from Kieron Gillen’s Eternals.', '#38bdf8', 'Uni-Mind Surge', ['Celestial', 'Cosmic', 'Modern'], 'cosmic']),
  ],
  'ikaris': [
    mk(['classic-ikaris', 'Classic Red & Blue Eternal', '1976', 'Crimson, cobalt, and gold Kirby-patterned cosmic armor channeling pure cosmic energy.', '#ef4444', 'Cosmic Optic Beam', ['Eternal', 'Flight', 'Prime'], 'classic']),
    mk(['prime-eternal', 'Prime Eternal Ceremonial', '2021', 'Gilded celestial-circuit regalia worn as the Prime Eternal of Olympia.', '#eab308', 'Solar Flare', ['Olympia', 'Golden', 'Cosmic'], 'solar']),
    mk(['unimind-blue', 'Celestial Matrix Armor', '2022', 'Luminous cobalt energy-weave forged for battling Deviants and Avengers alike.', '#38bdf8', 'Molecular Shield', ['Armored', 'Cosmic', 'Modern'], 'holo']),
  ],
  'kate-bishop': [
    mk(['classic-hawkeye', 'Classic Purple & Black', '2005', 'Signature purple-and-black tactical suit, hip quiver, and shades from Young Avengers.', '#a855f7', 'Trick-Arrow Barrage', ['Marksman', 'Young Avengers', 'Classic'], 'classic']),
    mk(['west-coast', 'Venice Beach Tactical', '2016', 'Sleeveless violet target gear and recurve bow from her Los Angeles PI agency.', '#c084fc', 'Grapple-Arrow Escape', ['LA Detective', 'Agile', 'Modern'], 'solar']),
    mk(['stealth-archer', 'Night-Ops Violet', '2021', 'Darkened midnight-purple tactical archery suit built for covert rooftop sweeps.', '#6366f1', 'Silent Pinpoint', ['Stealth', 'Tactical', 'Covert'], 'stealth']),
  ],
  'kamala-khan': [
    mk(['classic-msmarvel', 'Classic Burkini & Lightning', '2014', 'Cobalt tunic with golden lightning bolt, crimson scarf, and bangle bracelets.', '#3b82f6', 'Embiggen Smash', ['Polymorph', 'Jersey City', 'Iconic'], 'classic']),
    mk(['stormranger', 'Kree Stormranger Nano', '2019', 'Symbiotic Kree-engineered crimson-and-black nanotech suit with enhanced durability.', '#ef4444', 'Nano-Morph Guard', ['Kree Tech', 'Armored', 'Modern'], 'armored']),
    mk(['mutant-x', 'X-Men Blue & Gold', '2023', 'X-Men-styled navy, gold, and crimson scarf uniform honoring both her Inhuman and mutant heritage.', '#facc15', 'Hard-Light Embiggen', ['X-Men', 'Hybrid', 'Modern'], 'holo']),
  ],
  'riri-williams': [
    mk(['ironheart-mk3', 'Ironheart Model 3', '2018', 'Sleek magenta, black, and gold aerodynamic armor built by Riri from scratch.', '#ec4899', 'Repulsor Overdrive', ['Genius', 'Flight', 'Champions'], 'armored']),
    mk(['ironheart-mk1', 'MIT Prototype Mark I', '2016', 'Reverse-engineered raw steel-and-red prototype built in her MIT dorm room.', '#94a3b8', 'Prototype Surge', ['Origin', 'Heavy', 'DIY'], 'noir']),
    mk(['wakanda-heart', 'Wakandan Vibranium MK IV', '2022', 'Vibranium-laced crimson-and-gold nanotech armor with AI-assisted holographic HUD.', '#f59e0b', 'A.I. Target Lock', ['Vibranium', 'Holo HUD', 'Modern'], 'holo']),
  ],
  'vision-jonas': [
    mk(['classic-wiccan', 'Classic Demiurge Cloak', '2005', 'Midnight-black star-field bodysuit, silver headband, and sweeping crimson cape.', '#38bdf8', 'Wish-Craft Spell', ['Reality Magic', 'Young Avengers', 'Classic'], 'classic']),
    mk(['demiurge-form', 'The Demiurge Ascendant', '2013', 'Starlight-woven cosmic cloak channeling the omnipotent magic of all realms.', '#60a5fa', 'Multiverse Rewrite', ['Demiurge', 'Cosmic', 'Omega'], 'cosmic']),
    mk(['empyre-consort', 'Kree-Skrull Royal Consort', '2020', 'Gilded cobalt-and-crimson royal vestments worn beside Emperor Hulkling.', '#eab308', 'Royal Arcane Ward', ['Empyre', 'Royal', 'Mystic'], 'solar']),
  ],
  'hulkling': [
    mk(['classic-hulkling', 'Young Avengers Green & Purple', '2005', 'Emerald-and-violet shapeshifter suit with retractable wings and Kree-Skrull strength.', '#22c55e', 'Shape-Wing Blitz', ['Kree-Skrull', 'Shapeshifter', 'Young Avengers'], 'classic']),
    mk(['emperor-dorrek', 'Emperor Dorrek VIII', '2020', 'Gilded emerald-and-white royal warplate wielding the star-forged Excelsior sword.', '#eab308', 'Star-Sword Cleave', ['Empyre', 'Excelsior', 'Monarch'], 'solar']),
    mk(['space-knights', 'Star-Alliance Armor', '2022', 'Reinforced cosmic-emerald space armor built for defending the united Kree-Skrull Alliance.', '#10b981', 'Alliance Shield', ['Cosmic', 'Armored', 'Leader'], 'armored']),
  ],
  'america-chavez': [
    mk(['classic-star', 'Classic Star Denim Jacket', '2011', 'Distressed denim star-spangled jacket, red-and-white stripes, and interdimensional star portals.', '#ef4444', 'Star-Portal Kick', ['Multiverse Portals', 'Super Strength', 'Iconic'], 'classic']),
    mk(['ultimates-suit', 'Ultimates Cosmic Jacket', '2015', 'Deep-space reinforced navy-and-gold star jacket worn while solving cosmic-level threats.', '#3b82f6', 'Dimensional Shockwave', ['Ultimates', 'Cosmic', 'Flight'], 'cosmic']),
    mk(['thunderbolts-ops', 'West Coast Tactical', '2018', 'Streamlined crimson-and-black street combat gear built for rapid portal brawls.', '#dc2626', 'Portal Blitz', ['Street', 'Agile', 'Modern'], 'stealth']),
  ],
};

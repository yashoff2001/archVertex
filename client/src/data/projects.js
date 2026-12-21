const img = (id, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

/**
 * Project content for the static build.
 * Shape matches what the .NET API returns, so the site renders identically
 * whether it reads from here or from the API.
 */
export const projects = [
  {
    id: 1,
    title: 'Clay Court House',
    slug: 'clay-court-house',
    category: 'Residential',
    location: 'Sonoma, California',
    year: 2024,
    client: 'Private',
    area: '3,850 sq ft',
    featured: true,
    published: true,
    sortOrder: 1,
    summary:
      'A rammed-earth courtyard house that folds around an old live oak, trading one grand view for four quiet ones.',
    description:
      'The brief asked for a house that would stay cool through long dry summers without leaning on mechanical cooling. We answered with 600mm rammed-earth walls quarried from the site itself, arranged as four wings around a central court.\n\nThe oak at the centre was non-negotiable, so the plan bends around it. Living spaces face the court rather than the road; deep timber-lined reveals shade every opening by mid-morning. Thermal mass carries the night\u2019s coolness into the afternoon, and a simple cross-draught does the rest.\n\nMaterials were kept to three: earth, Douglas fir and unlacquered brass. They will all change colour over the next decade, which is rather the point.',
    heroImageUrl: img('photo-1600596542815-ffad4c1539a9'),
    images: [
      { id: 1, url: img('photo-1600585154340-be6161a56a0c'), caption: 'The entry court at mid-afternoon', sortOrder: 1 },
      { id: 2, url: img('photo-1600607687939-ce8a6c25118c'), caption: 'Living wing, looking back to the oak', sortOrder: 2 },
      { id: 3, url: img('photo-1600566753190-17f0baa2a6c3'), caption: 'Rammed earth meets Douglas fir joinery', sortOrder: 3 },
    ],
  },
  {
    id: 2,
    title: 'Mill & Meridian',
    slug: 'mill-and-meridian',
    category: 'Adaptive Reuse',
    location: 'Providence, Rhode Island',
    year: 2023,
    client: 'Meridian Works',
    area: '42,000 sq ft',
    featured: true,
    published: true,
    sortOrder: 2,
    summary:
      'A derelict 1890s textile mill reworked into eighteen workspaces, a public cafe and a courtyard the neighbourhood actually uses.',
    description:
      'Four floors of heavy timber had been empty for twenty-two years. Rather than strip it back to a blank shell, we catalogued what was worth keeping \u2014 the posts, the sawtooth roof lights, the river-facing loading doors \u2014 and designed the new programme to fit between them.\n\nNew insertions are deliberately legible: blackened steel stairs, glazed meeting pods and a cross-laminated timber mezzanine that touches the original structure at as few points as possible. Services run exposed, painted a single warm grey.\n\nThe courtyard was the unlock. Removing one collapsing outbuilding gave the block a south-facing public room, and the cafe that opens onto it now carries the building\u2019s footfall on weekends.',
    heroImageUrl: img('photo-1497366754035-f200968a6e72'),
    images: [
      { id: 4, url: img('photo-1497366811353-6870744d04b2'), caption: 'Mezzanine insertion in the north hall', sortOrder: 1 },
      { id: 5, url: img('photo-1524758631624-e2822e304c36'), caption: 'Original timber posts, retained and cleaned', sortOrder: 2 },
    ],
  },
  {
    id: 3,
    title: 'Fieldhouse Pavilion',
    slug: 'fieldhouse-pavilion',
    category: 'Civic',
    location: 'Boulder, Colorado',
    year: 2024,
    client: 'City of Boulder',
    area: '11,200 sq ft',
    featured: true,
    published: true,
    sortOrder: 3,
    summary:
      'A community sports pavilion in glulam and corrugated aluminium, built for hard use and long winters.',
    description:
      'A civic building on a tight public budget has to be honest about what it spends money on. Here it went into the roof: a glulam portal structure spanning 24 metres clear, so the hall can take a full court, a market or two hundred folding chairs.\n\nEverything else is plain. Corrugated aluminium cladding, polished concrete floors, birch ply linings at the heights people actually touch. Clerestory glazing runs the length of both flanks, which means the hall needs no artificial light on an overcast day.\n\nThe building is detailed to be repaired rather than replaced \u2014 bolted connections, standard sheet sizes, and a services route that a local contractor can work on without a specialist.',
    heroImageUrl: img('photo-1511818966892-d7d671e672a2'),
    images: [
      { id: 6, url: img('photo-1503387762-592deb58ef4e'), caption: 'Glulam portal frame, main hall', sortOrder: 1 },
    ],
  },
  {
    id: 4,
    title: 'Ridgeline Studio',
    slug: 'ridgeline-studio',
    category: 'Residential',
    location: 'Hudson Valley, New York',
    year: 2022,
    client: 'Private',
    area: '1,100 sq ft',
    featured: false,
    published: true,
    sortOrder: 4,
    summary: 'A painter\u2019s studio on an exposed ridge: one room, one north light, one wood stove.',
    description:
      'The site is windy, steep and two hundred metres from the nearest vehicle access, so the building had to be light enough to be carried in pieces. A platform-framed timber box sits on six screw piles, touching the hillside as gently as possible.\n\nThe entire north wall is glazed for even, shadowless working light. The south side is almost solid, heavily insulated and lined in untreated pine. A single stove heats the volume in under an hour.\n\nThere is no plumbing and no mains power \u2014 a roof array and a battery run the lights and a kettle. The client has worked there through four winters.',
    heroImageUrl: img('photo-1518780664697-55e3ad937233'),
    images: [
      { id: 7, url: img('photo-1416331108676-a22ccb276e35'), caption: 'North glazing at dusk', sortOrder: 1 },
    ],
  },
  {
    id: 5,
    title: 'Saffron House',
    slug: 'saffron-house',
    category: 'Interior',
    location: 'Lisbon, Portugal',
    year: 2023,
    client: 'Private',
    area: '2,400 sq ft',
    featured: false,
    published: true,
    sortOrder: 5,
    summary:
      'A full interior reworking of a 19th-century Lisbon apartment, warm-toned and stripped of a century of partitions.',
    description:
      'Seven previous conversions had left the apartment a warren of small dark rooms. We removed almost all of it, keeping only the structural spine and three original plaster ceilings that were worth the restoration bill.\n\nThe new plan runs one long enfilade from the street windows to the rear terrace. Colour does the dividing instead of walls: ochre plaster in the living room, deep terracotta in the study, lime white everywhere else.\n\nJoinery is in oiled cherry, made by a workshop twenty minutes away. Original azulejos found behind a stud wall were cleaned and reset in the kitchen.',
    heroImageUrl: img('photo-1586023492125-27b2c045efd7'),
    images: [
      { id: 8, url: img('photo-1618221195710-dd6b41faaea6'), caption: 'The enfilade, looking toward the terrace', sortOrder: 1 },
    ],
  },
  {
    id: 6,
    title: 'Alder Lane Terraces',
    slug: 'alder-lane-terraces',
    category: 'Urban',
    location: 'Portland, Oregon',
    year: 2025,
    client: 'Alder Lane Housing Trust',
    area: '64 homes',
    featured: false,
    published: true,
    sortOrder: 6,
    summary:
      'Sixty-four affordable homes arranged as four stepped terraces around a shared green, built in mass timber.',
    description:
      'A master plan and delivery for a community land trust. The density target was high for the neighbourhood, so the massing steps down toward the existing street frontage and rises at the rear, keeping the skyline familiar from the pavement.\n\nAll sixty-four homes are dual-aspect. Every front door is reached from the ground or from a shared deck wide enough to sit on \u2014 no internal corridors anywhere on the scheme.\n\nCLT panels were fabricated 90 minutes away and craned in over eleven weeks, which cut the on-site programme by roughly a third and kept disruption to the street short.',
    heroImageUrl: img('photo-1545324418-cc1a3fa10c00'),
    images: [
      { id: 9, url: img('photo-1460317442991-0ec209397118'), caption: 'Shared deck access, east terrace', sortOrder: 1 },
    ],
  },
]

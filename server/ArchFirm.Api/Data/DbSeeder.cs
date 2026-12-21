using ArchFirm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Data;

public static class DbSeeder
{
    const string U = "https://images.unsplash.com/";
    static string Img(string id, int w = 1600) => $"{U}{id}?auto=format&fit=crop&w={w}&q=80";

    public static async Task SeedAsync(AppDbContext db, IConfiguration cfg)
    {
        await db.Database.MigrateAsync();

        if (!await db.AdminUsers.AnyAsync())
        {
            var email = cfg["Seed:AdminEmail"];
            var pw = cfg["Seed:AdminPassword"];

            // No silent default: a blank password would otherwise create a
            // guessable admin account the first time this runs in production.
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(pw))
                throw new InvalidOperationException(
                    "Seed:AdminEmail and Seed:AdminPassword must be configured to create the first admin user.");

            db.AdminUsers.Add(new AdminUser
            {
                Email = email,
                DisplayName = "Studio Admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(pw)
            });
        }

        if (!await db.Services.AnyAsync())
        {
            db.Services.AddRange(
                new Service { Title = "Architectural Design", Icon = "drafting", SortOrder = 1,
                    Summary = "Ground-up design for homes, workplaces and public buildings, from first sketch to final detail.",
                    Description = "We begin with the site, the light and the way you want to live or work. Concept studies, massing, material palettes and full construction documentation are developed in-house, so the idea that excites you in week one survives all the way to the built thing." },
                new Service { Title = "Interior Architecture", Icon = "room", SortOrder = 2,
                    Summary = "Interiors drawn as carefully as the shell that holds them — joinery, light, texture and flow.",
                    Description = "Rooms are designed alongside the building, never bolted on afterwards. We detail millwork, specify finishes, design lighting schemes and coordinate furniture so every surface feels considered and quietly durable." },
                new Service { Title = "Renovation & Adaptive Reuse", Icon = "layers", SortOrder = 3,
                    Summary = "Giving good old buildings a second, better life without erasing what made them worth keeping.",
                    Description = "Heritage surveys, structural strategy and sensitive insertion. We work with conservation officers and specialist trades to bring older fabric up to modern comfort and energy standards while keeping its character intact." },
                new Service { Title = "Master Planning", Icon = "grid", SortOrder = 4,
                    Summary = "Site strategy and phasing for campuses, neighbourhoods and multi-building estates.",
                    Description = "Density studies, circulation, landscape framework and phased delivery plans. We test scenarios early and in public, so stakeholders can see the trade-offs before money is committed." },
                new Service { Title = "Sustainability Consulting", Icon = "leaf", SortOrder = 5,
                    Summary = "Low-energy design, embodied-carbon analysis and certification support.",
                    Description = "Passive-first design, thermal modelling, daylight analysis and whole-life carbon accounting. We support LEED, BREEAM and Passivhaus routes, but the goal is always a building that performs rather than a certificate on the wall." },
                new Service { Title = "Project Delivery", Icon = "clipboard", SortOrder = 6,
                    Summary = "Tendering, contract administration and site supervision through to handover.",
                    Description = "We stay involved after the drawings are issued: reviewing shop drawings, inspecting work on site, tracking variations and defending the design intent against the hundred small compromises that creep in during construction." }
            );
        }

        if (!await db.Projects.AnyAsync())
        {
            db.Projects.AddRange(
                new Project {
                    Title = "Clay Court House", Slug = "clay-court-house", Category = "Residential",
                    Location = "Sonoma, California", Year = 2024, Client = "Private", Area = "3,850 sq ft",
                    Featured = true, SortOrder = 1,
                    Summary = "A rammed-earth courtyard house that folds around an old live oak, trading one grand view for four quiet ones.",
                    Description = "The brief asked for a house that would stay cool through long dry summers without leaning on mechanical cooling. We answered with 600mm rammed-earth walls quarried from the site itself, arranged as four wings around a central court.\n\nThe oak at the centre was non-negotiable, so the plan bends around it. Living spaces face the court rather than the road; deep timber-lined reveals shade every opening by mid-morning. Thermal mass carries the night's coolness into the afternoon, and a simple cross-draught does the rest.\n\nMaterials were kept to three: earth, Douglas fir and unlacquered brass. They will all change colour over the next decade, which is rather the point.",
                    HeroImageUrl = Img("photo-1600596542815-ffad4c1539a9"),
                    Images = {
                        new ProjectImage { Url = Img("photo-1600585154340-be6161a56a0c"), Caption = "The entry court at mid-afternoon", SortOrder = 1 },
                        new ProjectImage { Url = Img("photo-1600607687939-ce8a6c25118c"), Caption = "Living wing, looking back to the oak", SortOrder = 2 },
                        new ProjectImage { Url = Img("photo-1600566753190-17f0baa2a6c3"), Caption = "Rammed earth meets Douglas fir joinery", SortOrder = 3 }
                    }
                },
                new Project {
                    Title = "Mill & Meridian", Slug = "mill-and-meridian", Category = "Adaptive Reuse",
                    Location = "Providence, Rhode Island", Year = 2023, Client = "Meridian Works", Area = "42,000 sq ft",
                    Featured = true, SortOrder = 2,
                    Summary = "A derelict 1890s textile mill reworked into eighteen workspaces, a public cafe and a courtyard the neighbourhood actually uses.",
                    Description = "Four floors of heavy timber had been empty for twenty-two years. Rather than strip it back to a blank shell, we catalogued what was worth keeping — the posts, the sawtooth roof lights, the river-facing loading doors — and designed the new programme to fit between them.\n\nNew insertions are deliberately legible: blackened steel stairs, glazed meeting pods and a cross-laminated timber mezzanine that touches the original structure at as few points as possible. Services run exposed, painted a single warm grey.\n\nThe courtyard was the unlock. Removing one collapsing outbuilding gave the block a south-facing public room, and the cafe that opens onto it now carries the building's footfall on weekends.",
                    HeroImageUrl = Img("photo-1497366754035-f200968a6e72"),
                    Images = {
                        new ProjectImage { Url = Img("photo-1497366811353-6870744d04b2"), Caption = "Mezzanine insertion in the north hall", SortOrder = 1 },
                        new ProjectImage { Url = Img("photo-1524758631624-e2822e304c36"), Caption = "Original timber posts, retained and cleaned", SortOrder = 2 }
                    }
                },
                new Project {
                    Title = "Fieldhouse Pavilion", Slug = "fieldhouse-pavilion", Category = "Civic",
                    Location = "Boulder, Colorado", Year = 2024, Client = "City of Boulder", Area = "11,200 sq ft",
                    Featured = true, SortOrder = 3,
                    Summary = "A community sports pavilion in glulam and corrugated aluminium, built for hard use and long winters.",
                    Description = "A civic building on a tight public budget has to be honest about what it spends money on. Here it went into the roof: a glulam portal structure spanning 24 metres clear, so the hall can take a full court, a market or two hundred folding chairs.\n\nEverything else is plain. Corrugated aluminium cladding, polished concrete floors, birch ply linings at the heights people actually touch. Clerestory glazing runs the length of both flanks, which means the hall needs no artificial light on an overcast day.\n\nThe building is detailed to be repaired rather than replaced — bolted connections, standard sheet sizes, and a services route that a local contractor can work on without a specialist.",
                    HeroImageUrl = Img("photo-1511818966892-d7d671e672a2"),
                    Images = { new ProjectImage { Url = Img("photo-1503387762-592deb58ef4e"), Caption = "Glulam portal frame, main hall", SortOrder = 1 } }
                },
                new Project {
                    Title = "Ridgeline Studio", Slug = "ridgeline-studio", Category = "Residential",
                    Location = "Hudson Valley, New York", Year = 2022, Client = "Private", Area = "1,100 sq ft",
                    SortOrder = 4,
                    Summary = "A painter's studio on an exposed ridge: one room, one north light, one wood stove.",
                    Description = "The site is windy, steep and two hundred metres from the nearest vehicle access, so the building had to be light enough to be carried in pieces. A platform-framed timber box sits on six screw piles, touching the hillside as gently as possible.\n\nThe entire north wall is glazed for even, shadowless working light. The south side is almost solid, heavily insulated and lined in untreated pine. A single stove heats the volume in under an hour.\n\nThere is no plumbing and no mains power — a roof array and a battery run the lights and a kettle. The client has worked there through four winters.",
                    HeroImageUrl = Img("photo-1518780664697-55e3ad937233"),
                    Images = { new ProjectImage { Url = Img("photo-1416331108676-a22ccb276e35"), Caption = "North glazing at dusk", SortOrder = 1 } }
                },
                new Project {
                    Title = "Saffron House", Slug = "saffron-house", Category = "Interior",
                    Location = "Lisbon, Portugal", Year = 2023, Client = "Private", Area = "2,400 sq ft",
                    SortOrder = 5,
                    Summary = "A full interior reworking of a 19th-century Lisbon apartment, warm-toned and stripped of a century of partitions.",
                    Description = "Seven previous conversions had left the apartment a warren of small dark rooms. We removed almost all of it, keeping only the structural spine and three original plaster ceilings that were worth the restoration bill.\n\nThe new plan runs one long enfilade from the street windows to the rear terrace. Colour does the dividing instead of walls: ochre plaster in the living room, deep terracotta in the study, lime white everywhere else.\n\nJoinery is in oiled cherry, made by a workshop twenty minutes away. Original azulejos found behind a stud wall were cleaned and reset in the kitchen.",
                    HeroImageUrl = Img("photo-1586023492125-27b2c045efd7"),
                    Images = { new ProjectImage { Url = Img("photo-1618221195710-dd6b41faaea6"), Caption = "The enfilade, looking toward the terrace", SortOrder = 1 } }
                },
                new Project {
                    Title = "Alder Lane Terraces", Slug = "alder-lane-terraces", Category = "Urban",
                    Location = "Portland, Oregon", Year = 2025, Client = "Alder Lane Housing Trust", Area = "64 homes",
                    SortOrder = 6,
                    Summary = "Sixty-four affordable homes arranged as four stepped terraces around a shared green, built in mass timber.",
                    Description = "A master plan and delivery for a community land trust. The density target was high for the neighbourhood, so the massing steps down toward the existing street frontage and rises at the rear, keeping the skyline familiar from the pavement.\n\nAll sixty-four homes are dual-aspect. Every front door is reached from the ground or from a shared deck wide enough to sit on — no internal corridors anywhere on the scheme.\n\nCLT panels were fabricated 90 minutes away and craned in over eleven weeks, which cut the on-site programme by roughly a third and kept disruption to the street short.",
                    HeroImageUrl = Img("photo-1545324418-cc1a3fa10c00"),
                    Images = { new ProjectImage { Url = Img("photo-1460317442991-0ec209397118"), Caption = "Shared deck access, east terrace", SortOrder = 1 } }
                }
            );
        }

        if (!await db.TeamMembers.AnyAsync())
        {
            db.TeamMembers.AddRange(
                new TeamMember { Name = "Mara Oyelaran", Role = "Founding Partner", SortOrder = 1,
                    PhotoUrl = Img("photo-1573496359142-b8d87734a5a2", 800), Email = "mara@terra-atelier.test",
                    Bio = "Mara founded the studio in 2011 after a decade on large civic projects. She leads design across the practice and still draws by hand at the start of every job." },
                new TeamMember { Name = "Tomas Reiniger", Role = "Partner, Technical", SortOrder = 2,
                    PhotoUrl = Img("photo-1472099645785-5658abf4ff4e", 800), Email = "tomas@terra-atelier.test",
                    Bio = "Tomas runs delivery and detailing. He is a Passivhaus-certified designer and the reason our buildings tend to come in close to the modelled energy figures." },
                new TeamMember { Name = "Ines Ferreira", Role = "Associate, Interiors", SortOrder = 3,
                    PhotoUrl = Img("photo-1580489944761-15a19d654956", 800), Email = "ines@terra-atelier.test",
                    Bio = "Ines leads interior architecture and material research. She keeps the studio's sample library, which has quietly taken over most of the second floor." },
                new TeamMember { Name = "Daniel Whitbourne", Role = "Associate, Urbanism", SortOrder = 4,
                    PhotoUrl = Img("photo-1507003211169-0a1dd7228f2d", 800), Email = "daniel@terra-atelier.test",
                    Bio = "Daniel works on master planning and housing. Before joining he spent six years in local-authority planning, which proves useful roughly once a week." }
            );
        }

        if (!await db.JournalPosts.AnyAsync())
        {
            db.JournalPosts.AddRange(
                new JournalPost { Title = "What rammed earth actually costs", Slug = "what-rammed-earth-actually-costs",
                    Author = "Tomas Reiniger", Tag = "Materials", PublishedAt = new DateTime(2025, 9, 14),
                    CoverImageUrl = Img("photo-1600596542815-ffad4c1539a9"),
                    Excerpt = "The honest numbers from Clay Court House, including the ones that surprised us.",
                    Body = "Clients ask about rammed earth because it looks extraordinary and sounds cheap. It is not cheap. Here is where the money actually went on Clay Court House.\n\n## Formwork dominates\n\nRoughly 40% of the wall cost was formwork and labour, not material. The soil was free — it came off the site — but the plywood, the ties and the crew who placed and compacted 180 cubic metres of it were not.\n\n## Where it pays back\n\nThe wall is structure, insulation mass, interior finish and exterior finish in one. Strip out the plasterboard, render, paint and service battens you would otherwise need and the gap narrows considerably. Over thirty years, with no cooling plant to replace, it closes.\n\n## What we would change\n\nWe would stabilise a slightly higher proportion of the mix. Two sections needed patching after an early rain event, and the repair is never quite invisible." },
                new JournalPost { Title = "Designing for the second owner", Slug = "designing-for-the-second-owner",
                    Author = "Mara Oyelaran", Tag = "Practice", PublishedAt = new DateTime(2025, 7, 2),
                    CoverImageUrl = Img("photo-1497366754035-f200968a6e72"),
                    Excerpt = "The most sustainable building is the one somebody still wants in forty years.",
                    Body = "Embodied carbon calculations usually assume a sixty-year life. Most buildings are gutted long before that, not because they fall down but because nobody can think of anything to do with them.\n\n## Generous structure, loose fit\n\nFloor-to-floor heights that allow a change of use. Spans that do not lock you into one plan. Risers with spare capacity. These cost money up front and are invisible in photographs, which is why they are the first things cut.\n\n## Be legible\n\nA future architect should be able to read your building in an afternoon. Keep structure separate from services, separate from skin, separate from fit-out. Label things. Leave the drawings somewhere findable." },
                new JournalPost { Title = "Eleven weeks of mass timber", Slug = "eleven-weeks-of-mass-timber",
                    Author = "Daniel Whitbourne", Tag = "Construction", PublishedAt = new DateTime(2025, 4, 23),
                    CoverImageUrl = Img("photo-1545324418-cc1a3fa10c00"),
                    Excerpt = "What we learned craning sixty-four CLT homes into a live residential street.",
                    Body = "The headline on Alder Lane was speed: superstructure topped out eleven weeks after the first panel landed. The useful lessons are smaller than that.\n\n## Sequencing is the whole job\n\nPanels arrive in the order the crane will lift them, which means the fabrication schedule is really the construction schedule. One late design change to a stair core pushed three deliveries and cost four days.\n\n## Protect the timber\n\nWe budgeted for temporary roofing from day one. The scheme next door did not, and spent six weeks drying out panels that had sat in Oregon rain." }
            );
        }

        await db.SaveChangesAsync();
    }
}

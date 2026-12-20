export const company = {
  name: "Trufabricator Construction",
  owner: "Brice Frillici",
  city: "Kent, WA",
  area: "South King County",
  archive: "https://www.trufabricator.com",
};
export const plans = {
  label: "Send Plans or Scope",
  href: "/contact-1/?type=scope",
};
export const quote = {
  label: "Request a Quote",
  href: "/contact-1/?type=quote",
};
export const nav = [
  ["Services", "/services/"],
  ["Projects", "/jobs/"],
  ["For Contractors", "/for-contractors/"],
  ["Credentials", "/business-credentials/"],
];
export const drawings = [
  {
    id: "frame",
    title: "Post & beam framing",
    alt: "Timber frame with a gable roof, exposed rafters and diagonal knee braces",
  },
  {
    id: "pergola",
    title: "Timber pergola",
    alt: "Open pergola with parallel wood slats carried on beams and posts",
  },
  {
    id: "garage",
    title: "Garage framing",
    alt: "Framed garage with a wide door opening and gable roof",
  },
];
export const projects = [
  {
    slug: "residential-beam-setting",
    title: "Residential beam setting",
    area: "Washington",
    category: "Remodel framing",
    image: "beam",
    alt: "Illustration of wood joists above a steel beam",
    source: "structural-steel-beam-installation-residential-wa",
    service: "Framing",
    link: "/framing/",
    intro:
      "A steel beam changes how the floor above an opening is supported. This field note looks at the point where a steel installation meets wood framing in a Washington home.",
    detail:
      "For a similar remodel, I’d start with the structural drawings and photos of the existing framing. We’ll identify who handles temporary support, steel delivery, lifting and installation, then mark the carpentry that comes before and after the lift.",
    action: plans,
  },
  {
    slug: "deck-design",
    title: "Custom deck design",
    area: "Washington",
    category: "Deck planning",
    image: "deck",
    alt: "Illustration showing deck boards, joists and supporting beams",
    source: "custom-deck-building-wa-simpson-design-transparent-pricing",
    service: "Residential work",
    link: "/services/#homeowners",
    intro:
      "A deck plan connects the layout you want with the materials behind the price. This field note explores deck planning with Simpson design tools.",
    detail:
      "A rough footprint, the height of the back door and a photo of the yard help me understand the job. Include any stairs, railings or changes in grade. We can compare framing, decking and hardware as separate parts of the estimate.",
    action: quote,
  },
  {
    slug: "kent-shed",
    title: "Kent shed planning",
    area: "Kent, WA",
    category: "Small structures",
    image: "garage",
    alt: "Illustration of a small gable frame with a wide opening",
    source: "custom-shed-project-kent-wa",
    service: "Residential work",
    link: "/services/#homeowners",
    intro:
      "Where will the doors swing, and what needs to fit through them? This planning guide looks at a small backyard structure in Kent.",
    detail:
      "Start with what you’ll store and how you’ll get to it. A sketch of the yard, approximate dimensions and notes on access help us discuss the footprint, base, wall openings and roof. Check local requirements before settling on a location.",
    action: quote,
  },
];

export type PlanChoice = { slug: string; planId: string };

export const webTiers = [
  { services: 2, percent: 8 },
  { services: 3, percent: 10 },
  { services: 4, percent: 12 },
  { services: 5, percent: 17 },
  { services: 6, percent: 20 },
] as const;

export type WebExclusion = { slug: string; planId?: string };
export const webExclusions: readonly WebExclusion[] = [];

export type Preset = {
  id: string;
  name: string;
  category: "Entretenimiento" | "Música" | "Productividad" | "Creatividad" | "Experiencia digital completa";
  active: boolean;
  choices: readonly PlanChoice[];
};

export const presets: readonly Preset[] = [
  {
    id: "entretenimiento",
    name: "Noche de streaming",
    category: "Entretenimiento",
    active: false,
    choices: [
      { slug: "netflix-premium", planId: "1" },
      { slug: "prime-video", planId: "1" },
    ],
  },
];

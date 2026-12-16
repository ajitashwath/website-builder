import type { BusinessType, Day, MainAction } from "./schemas";

export type QuestionId =
  | "name"
  | "area"
  | "services"
  | "hours"
  | "contact"
  | "photos"
  | "strengths"
  | "mainAction";

export type QuestionDef = {
  id: QuestionId;
  kicker: string;
  title: string;
  helper: string;
  skippable: boolean;
};

export type TypeConfig = {
  label: string;
  blurb: string;
  services: string[];
  strengths: string[];
  namePlaceholder: string;
  areaPlaceholder: string;
};

export const TYPE_CONFIGS: Record<BusinessType, TypeConfig> = {
  salon: {
    label: "Salon",
    blurb: "Hair, beauty and barber shops",
    namePlaceholder: "Mira's Hair Studio",
    areaPlaceholder: "Old Town, Portland",
    services: [
      "Haircut",
      "Hair color",
      "Highlights",
      "Blow-dry",
      "Beard trim",
      "Bridal styling",
      "Hair treatment",
      "Makeup",
    ],
    strengths: [
      "Friendly, relaxed service",
      "Takes time to listen",
      "Good with curly hair",
      "Clean, calm space",
      "Clear prices",
      "Easy to reach",
    ],
  },
  clinic: {
    label: "Clinic",
    blurb: "Doctors, dental and therapy",
    namePlaceholder: "Rivera Family Clinic",
    areaPlaceholder: "Maplewood, Portland",
    services: [
      "General check-up",
      "Dental cleaning",
      "Physiotherapy",
      "Vaccinations",
      "Health screening",
      "Nutrition advice",
      "Child health check",
      "Follow-up visit",
    ],
    strengths: [
      "Gentle, patient care",
      "Clear explanations",
      "Short waiting times",
      "Clean, calm rooms",
      "Easy to book",
      "Wheelchair accessible",
    ],
  },
  tutor: {
    label: "Tutor",
    blurb: "Tutoring and lessons",
    namePlaceholder: "Bright Path Tutoring",
    areaPlaceholder: "Maplewood, Portland",
    services: [
      "Maths tutoring",
      "English tutoring",
      "Science tutoring",
      "Reading support",
      "Exam practice",
      "Homework help",
      "Music lessons",
      "Test preparation",
    ],
    strengths: [
      "One-to-one lessons",
      "Patient with every learner",
      "Clear weekly progress notes",
      "Lessons at your pace",
      "Flexible lesson times",
      "Regular parent updates",
    ],
  },
  repair: {
    label: "Repair shop",
    blurb: "Bikes, phones and small repairs",
    namePlaceholder: "Oakline Bike Repair",
    areaPlaceholder: "Eastside, Portland",
    services: [
      "Diagnostic check",
      "Bike tune-up",
      "Phone screen repair",
      "Shoe repair",
      "Small appliance repair",
      "Computer tune-up",
      "Watch battery",
      "General repairs",
    ],
    strengths: [
      "Same-day repairs",
      "Clear, upfront quotes",
      "Careful workmanship",
      "Honest advice",
      "Hard-to-find parts",
      "Friendly service",
    ],
  },
};

export const QUESTIONS: QuestionDef[] = [
  {
    id: "name",
    kicker: "Basics",
    title: "What is your business called?",
    helper: "This name appears at the top of your site.",
    skippable: false,
  },
  {
    id: "area",
    kicker: "Location",
    title: "Where are your customers?",
    helper: "Add your area or neighborhood. Add a street address if people visit you.",
    skippable: true,
  },
  {
    id: "services",
    kicker: "Services",
    title: "What do you offer?",
    helper: "Tap what you do. You can add your own and set a starting price if you like.",
    skippable: true,
  },
  {
    id: "hours",
    kicker: "Hours",
    title: "When are you open?",
    helper: "Tap the days you are open, then set the times. Skip if you work by appointment.",
    skippable: true,
  },
  {
    id: "contact",
    kicker: "Contact",
    title: "How can people reach you?",
    helper: "Add a phone number, WhatsApp, or both. Include the country code for WhatsApp.",
    skippable: true,
  },
  {
    id: "photos",
    kicker: "Photos",
    title: "Show people your place.",
    helper: "Add a few photos of your space or work. You can skip this and add photos later.",
    skippable: true,
  },
  {
    id: "strengths",
    kicker: "What makes you different",
    title: "What should people know about you?",
    helper: "Pick up to 3. These become short points on your site.",
    skippable: true,
  },
  {
    id: "mainAction",
    kicker: "Main button",
    title: "What should people do first?",
    helper: "Pick the one action you want most. It becomes the main button on your site.",
    skippable: false,
  },
];

export const DAY_ORDER: Day[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const DAY_SHORT_LABELS: Record<Day, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export const MAIN_ACTION_OPTIONS: {
  value: MainAction;
  label: string;
  description: string;
}[] = [
  { value: "call", label: "Call me", description: "People tap to call your phone." },
  {
    value: "whatsapp",
    label: "Message on WhatsApp",
    description: "Opens WhatsApp with a ready message.",
  },
  { value: "visit", label: "Visit my place", description: "People get directions to your address." },
];

export const MAX_STRENGTHS = 3;
export const MAX_PHOTOS = 8;

export function getMainActionLabel(action: MainAction): string {
  return MAIN_ACTION_OPTIONS.find((option) => option.value === action)?.label ?? "Call me";
}

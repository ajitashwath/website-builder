import { siteSchema, type Site } from "@/lib/schemas";

const SEED_TIME = "2026-12-01T09:00:00.000Z";

export const seedSites: Site[] = siteSchema.array().parse([
  {
    slug: "miras-hair-studio",
    editToken: "demo-mira-edit-token",
    published: true,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
    profile: {
      type: "salon",
      name: "Mira's Hair Studio",
      area: "Old Town, Portland",
      services: [
        { name: "Haircut and finish", price: "from $45" },
        { name: "Color and highlights", price: "from $95" },
        { name: "Blow-dry", price: "from $30" },
        { name: "Deep conditioning", price: "from $35" },
      ],
      hours: [
        { day: "tue", open: "09:00", close: "18:00" },
        { day: "wed", open: "09:00", close: "18:00" },
        { day: "thu", open: "09:00", close: "19:00" },
        { day: "fri", open: "09:00", close: "18:00" },
        { day: "sat", open: "09:00", close: "15:00" },
      ],
      phone: "+1 503 555 0142",
      whatsapp: "+1 503 555 0142",
      address: "14 Juniper Lane, Portland",
      photos: [
        {
          url: "/seeds/salon-1.jpg",
          alt: "Two styling chairs and round mirrors in a warm terracotta salon",
        },
        {
          url: "/seeds/salon-2.jpg",
          alt: "Shampoo basin with folded towels and a plant by the window",
        },
      ],
      strengths: ["One client at a time", "Curly and wavy hair", "Low-ammonia color"],
      mainAction: "whatsapp",
      offer: {
        title: "First visit: 10% off color",
        body: "Mention this page when you book. One offer per person.",
      },
    },
    spec: {
      theme: "calm",
      sections: ["hero", "services", "offer", "about", "gallery", "hours", "contact"],
      copy: {
        hero: {
          eyebrow: "Hair studio in Old Town",
          headline: "Hair that feels like you.",
          body: "A calm, one-chair studio for cuts, color and easy care. Message me to find a time that works.",
        },
        services: {
          heading: "What I do",
          intro: "Simple services with clear starting prices. We confirm the final price before we begin.",
        },
        offer: {
          heading: "A little thank you",
          intro: "For new clients who want to try color.",
        },
        about: {
          heading: "A slower kind of salon",
          body: "I work with one client at a time, so your appointment never feels rushed. Whether your hair is curly, wavy or somewhere in between, we plan a cut and color that works for your routine.",
        },
        gallery: {
          heading: "The studio",
          intro: "A look inside the space on Juniper Lane.",
        },
        hours: {
          heading: "Opening hours",
          intro: "Booking ahead is best. Walk-ins are welcome when there is a free chair.",
        },
        contact: {
          heading: "Come and say hello",
          intro: "Message on WhatsApp to ask about a time. You can also call during opening hours.",
        },
      },
      banner: { kind: "none", text: "" },
    },
  },
  {
    slug: "oakline-bike-repair",
    editToken: "demo-oakline-edit-token",
    published: true,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
    profile: {
      type: "repair",
      name: "Oakline Bike Repair",
      area: "Eastside, Portland",
      services: [
        { name: "Basic tune-up", price: "from $60" },
        { name: "Brake and gear check", price: "from $35" },
        { name: "Flat tire repair", price: "from $20" },
        { name: "Full overhaul", price: "from $160" },
      ],
      hours: [
        { day: "tue", open: "08:30", close: "17:30" },
        { day: "wed", open: "08:30", close: "17:30" },
        { day: "thu", open: "08:30", close: "17:30" },
        { day: "fri", open: "08:30", close: "17:30" },
        { day: "sat", open: "09:00", close: "14:00" },
      ],
      phone: "+1 503 555 0186",
      whatsapp: "+1 503 555 0186",
      address: "28 Oakline Road, Portland",
      photos: [
        {
          url: "/seeds/bike-1.jpg",
          alt: "Bicycle on a repair stand in a tidy workshop with tools on the wall",
        },
      ],
      strengths: ["Same-day repairs", "Clear, upfront quotes", "All bike types welcome"],
      mainAction: "call",
    },
    spec: {
      theme: "bold",
      sections: ["hero", "services", "about", "gallery", "hours", "contact"],
      copy: {
        hero: {
          eyebrow: "Bike repair in Eastside",
          headline: "Back on the road, without the runaround.",
          body: "Straightforward repairs for everyday bikes. Call the workshop for a clear answer on what your bike needs and what it costs.",
        },
        services: {
          heading: "Repairs and prices",
          intro: "Starting prices for common jobs. You get a firm quote before any work starts.",
        },
        about: {
          heading: "Fixed here, fixed right",
          body: "Every bike gets a proper look before work starts. I explain what is worn, what can wait and what it will cost, then fix it with care.",
        },
        gallery: {
          heading: "Inside the workshop",
          intro: "The bench on Oakline Road.",
        },
        hours: {
          heading: "When the workshop is open",
          intro: "Call ahead to check same-day space.",
        },
        contact: {
          heading: "Bring your bike in",
          intro: "Call first so the bike can be looked at when you arrive.",
        },
      },
      banner: {
        kind: "notice",
        text: "Closed 24 December to 1 January for the winter break.",
      },
    },
  },
  {
    slug: "bright-path-tutoring",
    editToken: "demo-bright-edit-token",
    published: true,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
    profile: {
      type: "tutor",
      name: "Bright Path Tutoring",
      area: "Maplewood, Portland",
      services: [
        { name: "Primary maths", price: "$40 a session" },
        { name: "Reading and writing", price: "$40 a session" },
        { name: "Homework help", price: "$35 a session" },
        { name: "Exam practice", price: "$45 a session" },
      ],
      hours: [
        { day: "mon", open: "15:30", close: "19:00" },
        { day: "tue", open: "15:30", close: "19:00" },
        { day: "wed", open: "15:30", close: "19:00" },
        { day: "thu", open: "15:30", close: "19:00" },
        { day: "sat", open: "09:00", close: "13:00" },
      ],
      phone: "+1 503 555 0173",
      whatsapp: "+1 503 555 0173",
      address: "Maplewood Library, 2nd floor, Portland",
      photos: [
        {
          url: "/seeds/study-1.jpg",
          alt: "Stack of books, an apple and alphabet blocks on a wooden table",
        },
        {
          url: "/seeds/study-2.jpg",
          alt: "Colorful stack of books against a soft gray background",
        },
      ],
      strengths: [
        "Patient, one-to-one lessons",
        "Clear weekly progress notes",
        "Primary and early secondary",
      ],
      mainAction: "whatsapp",
    },
    spec: {
      theme: "editorial",
      sections: ["hero", "services", "about", "gallery", "hours", "contact"],
      copy: {
        hero: {
          eyebrow: "Tutoring in Maplewood",
          headline: "A steady hand with school work.",
          body: "One-to-one lessons for primary and early secondary students. Tell me where your child is stuck and we will start from there.",
        },
        services: {
          heading: "Lessons",
          intro: "Prices are per session. Message me to ask about a time.",
        },
        about: {
          heading: "Small steps, made clear",
          body: "Lessons move at your child's pace. I explain one idea at a time, check that it has landed, and send a short note each week so you know what we covered.",
        },
        gallery: {
          heading: "Where lessons happen",
          intro: "The quiet study corner at Maplewood Library.",
        },
        hours: {
          heading: "Lesson times",
          intro: "Term-time afternoons and Saturday mornings.",
        },
        contact: {
          heading: "Book a first chat",
          intro: "Send a message with your child's year group and the subject you would like help with.",
        },
      },
      banner: { kind: "none", text: "" },
    },
  },
]);

/* ============================================================
   CIRCUIT BENCH — owner configuration
   Edit ONLY this file to rebrand the theme.
   Everything else reads from window.CONFIG.
   ============================================================ */
window.CONFIG = {
  brandName: "Circuit Bench",
  tagline: "Diagnosed properly. Fixed once.",
  refPrefix: "MR",

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: "8801710000000",
  whatsappHello: "Assalamu alaikum, I need a repair estimate",

  currency: "৳",
  email: "bench@circuitbench.example",
  social: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    tiktok: "#"
  },

  shop: {
    address: "Shop 12, Level 2, Computer City, Dhanmondi, Dhaka 1209",
    hours: "Sat–Thu 10:00–20:00 · Friday 15:00–20:00",
    phone: "01710000000",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Computer+City+Dhanmondi+Dhaka"
  },

  pickup: {
    free: true,
    areas: ["Dhanmondi", "Mohammadpur", "Mirpur", "Uttara", "Banani", "Gulshan", "Bashundhara R/A", "Badda"],
    feeOutside: 150
  },

  charges: {
    diagnosis: 300,
    expressSameDay: 500
  },

  warranty: { partsDays: 90, labourDays: 30 },

  turnaround: { screenHours: 2, batteryHours: 1, waterDamageDays: 3 },

  storageKeys: {
    draft: "mr.draft.v1",
    profile: "mr.profile.v1",
    tickets: "mr.tickets.v1",
    theme: "mr.theme.v1",
    recent: "mr.recent.v1"
  }
};

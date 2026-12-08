export const FACILITY_SCENARIOS = Object.freeze([
  {
    id: "hospital-cafeteria",
    name: "Regional Hospital Cafeteria & Supply Wing",
    sector: "Healthcare Foodservice & Logistics",
    summary:
      "420 tons/yr commercial healthcare facility suffering an 18.2% MRF contamination rate from food trays and liquid cups tossed into single-stream recycling — triggering full load rejection and +$85/ton surcharges.",
    recommendedInterventions: [
      "liquidPourStations",
      "organicsComposting",
      "occBaler",
    ],
    manifest: {
      facilityName: "Regional Hospital Cafeteria & Supply Wing",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 24, tonsToRecycling: 58, tonsToCompost: 0, tonsToSpecialRecovery: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 14, tonsToRecycling: 22, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 12, tonsToRecycling: 16, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 8, tonsToRecycling: 10, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 3, tonsToRecycling: 7, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 4, tonsToRecycling: 6, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 5, tonsToRecycling: 5, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 126, tonsToRecycling: 21, tonsToCompost: 10 },
        { materialId: "yard_trimmings", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 6 },
        { materialId: "ewaste", tonsToLandfill: 3, tonsToRecycling: 1, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 6, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 53, tonsToRecycling: 5.6, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "university-dining",
    name: "University Commons & Student Dining Hall",
    sector: "Higher Education Campus",
    summary:
      "680 tons/yr campus dining hub where 240+ tons of food waste landfill methane and 14.8% wish-cycling contamination overwhelm single-stream collection.",
    recommendedInterventions: [
      "organicsComposting",
      "smartBinSorting",
      "liquidPourStations",
    ],
    manifest: {
      facilityName: "University Commons & Student Dining Hall",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 32, tonsToRecycling: 74, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 28, tonsToRecycling: 46, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 22, tonsToRecycling: 34, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 10, tonsToRecycling: 14, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 6, tonsToRecycling: 18, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 5, tonsToRecycling: 9, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 8, tonsToRecycling: 12, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 218, tonsToRecycling: 24, tonsToCompost: 24 },
        { materialId: "yard_trimmings", tonsToLandfill: 14, tonsToRecycling: 2, tonsToCompost: 12 },
        { materialId: "ewaste", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 60, tonsToRecycling: 10, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "tech-office",
    name: "Commercial Tech Office (6-Floor HQ)",
    sector: "Commercial Workplace",
    summary:
      "245 tons/yr urban office campus hovering at 13.1% MRF contamination due to breakroom liquids and food wrappers in paper/aluminum bins, plus unrecovered IT e-waste.",
    recommendedInterventions: [
      "liquidPourStations",
      "occBaler",
      "ewasteWoodRecovery",
    ],
    manifest: {
      facilityName: "Commercial Tech Office (6-Floor HQ)",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 10, tonsToRecycling: 36, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 16, tonsToRecycling: 44, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 8, tonsToRecycling: 14, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 3, tonsToRecycling: 5, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 4, tonsToRecycling: 11, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 1, tonsToRecycling: 2, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 3, tonsToRecycling: 6, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 34, tonsToRecycling: 11, tonsToCompost: 4 },
        { materialId: "yard_trimmings", tonsToLandfill: 0, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "ewaste", tonsToLandfill: 7, tonsToRecycling: 1.8, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 2, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 17.2, tonsToRecycling: 5, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "municipal-district",
    name: "Municipal Curbside District (12,500 Households)",
    sector: "Municipal Solid Waste Authority",
    summary:
      "9,800 tons/yr residential district experiencing a 15.4% curbside single-stream contamination spike from bagged trash and yard debris, costing >$400k/yr in MRF rejections.",
    recommendedInterventions: [
      "smartBinSorting",
      "organicsComposting",
      "ewasteWoodRecovery",
    ],
    manifest: {
      facilityName: "Municipal Curbside District (12,500 Households)",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 410, tonsToRecycling: 940, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 390, tonsToRecycling: 780, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 210, tonsToRecycling: 260, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 150, tonsToRecycling: 190, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 55, tonsToRecycling: 115, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 70, tonsToRecycling: 110, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 220, tonsToRecycling: 340, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 1620, tonsToRecycling: 140, tonsToCompost: 180 },
        { materialId: "yard_trimmings", tonsToLandfill: 680, tonsToRecycling: 90, tonsToCompost: 520 },
        { materialId: "ewaste", tonsToLandfill: 85, tonsToRecycling: 25, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 320, tonsToRecycling: 30, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 1550, tonsToRecycling: 212, tonsToCompost: 0 },
      ],
    },
  },
]);

export function getScenarioById(id) {
  return FACILITY_SCENARIOS.find((s) => s.id === id) || null;
}

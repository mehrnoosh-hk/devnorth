export const SIDEBAR_CONTENT = {
  appName: "DevNorth",

  navigation: {
    competencyMap: "Competency Map",
    practiceLogs: "Practice Logs",
    configuration: "Configuration",
  },

  aiIntelligence: {
    title: "AI Intelligence",
    description: (standard: string) =>
      `Evaluations calibrated against ${standard}. Data persists locally.`,
    standardLevel: "Staff+ standards",
  },
};

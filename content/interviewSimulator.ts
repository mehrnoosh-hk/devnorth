export const INTERVIEW_SIMULATOR_CONTENT = {
  // Error messages
  analysisFailed: "Analysis failed. Please try again.",

  // Summary Report
  summaryReport: {
    title: "Readiness Dossier",
    compositeScoreLabel: "Composite Score",
    benchmarkedRoleLabel: "Benchmarked Role",
    strategicAssessmentLabel: "Strategic Assessment",
    returnButton: "Return to Analysis Hub",
  },

  // Evaluation Terminal
  evaluationTerminal: {
    title: "Evaluation Terminal",
    assessmentSuffix: "Assessment",
    readinessCalibration: "Readiness Calibration",
    contextualStandardsTitle: "Contextual Standards",
    contextualStandardsDescription: (level: string) =>
      `Responses are evaluated for ${level} behavioral depth, targeting architectural trade-offs and leadership signals.`,
    staffLevel: "Staff-level",
    verbatimLogs: "VERBATIM LOGS",
    noInputProvided: "No verbal input provided.",
    signalStrengthsLabel: "Signal Strengths",
    growthVectorsLabel: "Growth Vectors",
    synthesizeButton: "Synthesize Report",
    synthesizingButton: "Synthesizing...",

    // AI Origin Detection
    aiDetection: {
      humanLabel: "HUMAN",
      aiLabel: "AI",
      detectionSignalTitle: "Detection Signal",
      highHumanProbability: "High Human Probability",
      highAIProbability: "High AI Probability",
      mixedSignals: "Mixed Signals",
    },
  },

  // Scenario Probe (Interview Mode)
  scenarioProbe: {
    title: "Scenario Probe",
    stepLabel: (current: number, total: number) => `Step ${current} of ${total}`,
    calibratingTitle: "Calibrating Analysis",
    calibratingDescription: "Synthesizing behavioral signals with senior benchmarks...",
    focusHint: "Focus on trade-offs and team leadership evidence.",
    inputLabel: "Secure Performance Stream",
    inputPlaceholder: "Provide scenarios, technical constraints, and decisions...",
    previousButton: "Previous",
    nextButton: "Next Step",
    finalizeButton: "Finalize Analysis",
  },
};

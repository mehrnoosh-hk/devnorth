export const ADD_SKILL_MODAL_CONTENT = {
  // Header
  editMode: {
    title: "Update Competency",
    subtitle: "Refining Matrix Entry",
  },
  createMode: {
    title: "Define Competency",
    subtitle: "New Matrix Entry",
  },

  // Sections
  sections: {
    skillFoundation: "Skill Foundation",
    priority: "Priority",
    probeDepth: "Probe Depth",
    intelligenceTuning: "Intelligence Tuning",
  },

  // Form Fields
  fields: {
    identity: {
      label: "Identity",
      placeholder: "e.g. Distributed Systems",
    },
    classification: {
      label: "Classification",
    },
    description: {
      label: "Description & Criteria",
      placeholder: "Primary evaluation targets for this skill...",
    },
    weight: {
      label: "Weight",
      suffix: (value: number) => `${value}/5`,
    },
    questions: {
      label: "Questions",
      suffix: (count: number) => `${count} Qs`,
    },
    customPrompt: {
      label: "Custom Assessment Context",
      description: "Refine the AI's focus for situational probing.",
      placeholder: "e.g. 'Emphasize cloud-native scalability' or 'Focus on team leadership during outages'",
    },
  },

  // Buttons
  buttons: {
    save: "Save Changes",
    register: "Register Competency",
  },
};

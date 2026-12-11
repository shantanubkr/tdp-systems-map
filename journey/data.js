/** Editable content for the Section 138 journey map. */
window.JOURNEY_DATA = {
  timeline: [
    "Cheque bounces",
    "Demand notice",
    "15 days to pay",
    "Complaint filed",
    "Summons",
    "Accused appears, gets bail",
    "Hearings and trial",
    "Judgment or settlement",
  ],
  zoomStages: [
    "Cheque bounces",
    "Demand notice",
    "15 days to pay",
    "Complaint filed",
    "Summons",
  ],
  artefacts: [
    { main: "Returned cheque", secondary: "Bank return memo" },
    { main: "Demand notice", secondary: "Speed post receipt" },
    { main: "15-day calendar", secondary: "First Step pack" },
    { main: "Complaint file", secondary: "Court fee stamp" },
    { main: "Summons", secondary: "Address not found" },
  ],
  /** One dashed illustration slot per stage (swap image path when ready). */
  stageIllustrations: [
    { label: "Stage illustration", image: "" },
    { label: "Stage illustration", image: "" },
    { label: "Stage illustration", image: "" },
    { label: "Stage illustration", image: "" },
    { label: "Stage illustration", image: "" },
  ],
  neutral: [
    { icon: "postman", label: "Postman" },
    { icon: "staff", label: "Court staff" },
    { icon: "magistrate", label: "Magistrate" },
    { icon: "police", label: "Police" },
    { icon: "mediator", label: "Mediator or Lok Adalat" },
  ],
  complainant: {
    title: "Complainant",
    image: "assets/confused_complainant.png",
    allies: [
      { icon: "advocate", label: "Their advocate" },
      { icon: "bank", label: "The bank" },
      { icon: "notary", label: "Notary or typist" },
    ],
    actions: [
      "Gets the return memo",
      "Sends the demand notice",
      "Waits for a reply",
      "Files the complaint",
      "Waits for the accused to appear",
    ],
    frustration: [0.78, 0.9, 0.26, 0.88, 1.0],
    quotes: [
      { kind: "interview", text: "Quote from interview" },
      { kind: "interview", text: "Quote from interview" },
      { kind: "first-step", text: "To be written" },
      { kind: "interview", text: "Quote from interview" },
      { kind: "interview", text: "Quote from interview" },
    ],
  },
  accused: {
    title: "Accused",
    image: "assets/uncertain_accused.png",
    allies: [
      { icon: "advocate", label: "Their advocate" },
      { icon: "family", label: "Family or friends" },
    ],
    actions: [
      "May not know yet",
      "Gets the notice",
      "Has 15 days to pay",
      "Case filed against them",
      "Summons comes, or doesn't",
    ],
    frustration: [0.15, 0.92, 0.5, 0.86, 0.4],
    quotes: [
      { kind: "interview", text: "Quote from interview" },
      { kind: "interview", text: "Quote from interview" },
      { kind: "first-step", text: "To be written" },
      { kind: "interview", text: "Quote from interview" },
      { kind: "interview", text: "Quote from interview" },
    ],
  },
  stickies: [
    { stage: 2, lines: ["Nobody uses", "these 15 days"] },
    {
      stage: 4,
      lines: ["The summons often", "doesn't reach because", "the address is old"],
    },
    {
      stage: 1,
      lines: ["This is where a", "conversation", "could start"],
    },
    { timeline: 6, lines: ["Hearing dates keep moving"] },
  ],
  firstStep: {
    label: "First Step sits here",
    betweenStages: [2, 3],
  },
  frustrationLine: {
    complainantStart: 0.3,
    accusedStart: 0.45,
    endLevel: 0.5,
  },
  presentation: [
    {
      id: "overview",
      title: "Eight steps in a cheque bounce case",
      hint: "We will zoom into the first five.",
    },
    {
      id: "zoom",
      title: "Steps one to five",
      hint: "Follow the path left to right.",
    },
    {
      id: "personas",
      title: "Complainant and accused",
      hint: "Two lanes, one shared process in the middle.",
    },
    { id: "stage-0", title: "Cheque bounces", stage: 0 },
    { id: "stage-1", title: "Demand notice", stage: 1 },
    { id: "stage-2", title: "15 days to pay", stage: 2 },
    { id: "stage-3", title: "Complaint filed", stage: 3 },
    { id: "stage-4", title: "Summons", stage: 4 },
    {
      id: "first-step",
      title: "Room for First Step",
      stage: 2,
      highlightFirstStep: true,
    },
    {
      id: "finale",
      title: "Full picture",
      hint: "Frustration lines are illustrative, not measured.",
    },
  ],
};
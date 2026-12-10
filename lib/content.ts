export const programs = [
  { title: "Grammar", code: "01", description: "Build sentence fluency, punctuation, and usage through focused practice." },
  { title: "Vocabulary", code: "02", description: "Explore word roots, context clues, and precise academic language." },
  { title: "Reading comprehension", code: "03", description: "Interpret texts, identify evidence, and strengthen inference skills." },
  { title: "Academic writing", code: "04", description: "Develop clear paragraphs, organized essays, and thoughtful revision." },
  { title: "SAT Reading and Writing", code: "05", description: "Prepare for reading, language conventions, and rhetorical skills." },
  { title: "College essay preparation", code: "06", description: "Plan authentic personal narratives and refine written expression." }
] as const;

export const dashboards = {
  student: { title: "Student", intro: "A personal learning workspace.", panels: [
    ["Learning pathway", "Recommended lessons and practice will appear here."],
    ["Skill mastery", "Track grammar, vocabulary, reading and writing progress."],
    ["Assessments", "Find assigned quizzes and diagnostic results."],
    ["Writing studio", "Draft, revise and review writing feedback."]
  ] },
  parent: { title: "Parent", intro: "Understand your child's learning journey.", panels: [
    ["Linked learners", "Verified child accounts will appear here."],
    ["Progress reports", "Review skill growth and completed practice."],
    ["Learning activity", "See recent assignments and study habits."],
    ["Membership", "Manage subscriptions after payment integration."]
  ] },
  teacher: { title: "Teacher", intro: "Plan instruction and monitor assigned learners.", panels: [
    ["Class roster", "View only authorized, assigned students."],
    ["Assignments", "Create and organize learning activities."],
    ["Assessment insights", "Identify skill gaps from verified results."],
    ["Content library", "Review and curate instructional material."]
  ] },
  admin: { title: "Administrator", intro: "Manage the learning platform responsibly.", panels: [
    ["User management", "Manage roles through trusted administrative workflows."],
    ["Curriculum", "Review modules and publication status."],
    ["Operations", "Monitor platform health and service configuration."],
    ["Audit and billing", "Review authorized activity and payment status."]
  ] }
} as const;
export type Role = keyof typeof dashboards;
export function isRole(value: string): value is Role {
  return Object.prototype.hasOwnProperty.call(dashboards, value);
}

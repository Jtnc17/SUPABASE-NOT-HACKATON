export type StepKind = "milestone" | "branch" | "note";
export type TopicStatus = "available" | "soon";

export type Check = {
  id: string;
  question: string;
  options: string[];
  answer_index: number;
  explain: string;
};

export type Step = {
  id: string;
  topic_id: string;
  order_index: number;
  kind: StepKind;
  title: string;
  summary: string;
  body_md: string;
  practice_md: string | null;
  minutes: number;
  checks: Check[];
};

export type Topic = {
  id: string;
  title: string;
  tagline: string;
  icon: string;
  angle: number;
  est_minutes: number;
  status: TopicStatus;
  order_index: number;
  steps: Step[];
};

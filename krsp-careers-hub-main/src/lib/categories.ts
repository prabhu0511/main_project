export type JobCategory = "biomedical" | "mechanical" | "agriculture" | "civil" | "it" | "other";

export const CATEGORY_TITLES: Record<JobCategory, string> = {
  biomedical: "Biomedical jobs",
  mechanical: "Mechanical Jobs",
  agriculture: "Agriculture Jobs",
  civil: "Civil Jobs",
  it: "IT Jobs",
  other: "Other Jobs",
};

export const CATEGORY_OPTIONS: { value: JobCategory; label: string }[] = [
  { value: "biomedical", label: "Biomedical" },
  { value: "mechanical", label: "Mechanical" },
  { value: "agriculture", label: "Agriculture" },
  { value: "civil", label: "Civil" },
  { value: "it", label: "IT" },
  { value: "other", label: "Other" },
];

export type IntakeState = {
  profile: {
    name: string;
    careerYears: string;
    currentStatus: string;
    roleKeywords: string;
    techStack: string;
    strengthKeywords: string;
    oneLineSummary: string;
  };
  target: {
    companyName: string;
    jobTitle: string;
    domain: string;
    motivation: string;
    targetHighlights: string;
  };
  jobPosting: {
    url: string;
    rawText: string;
    summary: string;
    responsibilities: string;
    requirements: string;
    preferredQualifications: string;
    keywords: string;
    companyNotes: string;
  };
  essayRequest: {
    essayPrompt: string;
    characterLimit: string;
    mustEmphasize: string;
    avoidPoints: string;
    userQuestion: string;
  };
  writing: {
    tone: string;
    bannedPhrases: string;
    requiredKeywords: string;
    avoidTone: string;
    lengthPreference: string;
    paragraphCount: string;
  };
  experiences: Array<{
    id: string;
    selected: boolean;
    title: string;
    type: string;
    period: string;
    tags: string;
    problem: string;
    role: string;
    action: string;
    result: string;
    metrics: string;
    learning: string;
  }>;
};

export const defaultIntakeState: IntakeState = {
  profile: {
    name: "",
    careerYears: "",
    currentStatus: "",
    roleKeywords: "",
    techStack: "",
    strengthKeywords: "",
    oneLineSummary: "",
  },
  target: {
    companyName: "",
    jobTitle: "",
    domain: "",
    motivation: "",
    targetHighlights: "",
  },
  jobPosting: {
    url: "",
    rawText: "",
    summary: "",
    responsibilities: "",
    requirements: "",
    preferredQualifications: "",
    keywords: "",
    companyNotes: "",
  },
  essayRequest: {
    essayPrompt: "",
    characterLimit: "",
    mustEmphasize: "",
    avoidPoints: "",
    userQuestion: "",
  },
  writing: {
    tone: "담백함",
    bannedPhrases: "",
    requiredKeywords: "",
    avoidTone: "",
    lengthPreference: "보통",
    paragraphCount: "2",
  },
  experiences: [
    {
      id: "exp-1",
      selected: true,
      title: "",
      type: "",
      period: "",
      tags: "",
      problem: "",
      role: "",
      action: "",
      result: "",
      metrics: "",
      learning: "",
    },
    {
      id: "exp-2",
      selected: true,
      title: "",
      type: "",
      period: "",
      tags: "",
      problem: "",
      role: "",
      action: "",
      result: "",
      metrics: "",
      learning: "",
    },
  ],
};

function pushIfValue(lines: string[], label: string, value: string) {
  const normalized = value.trim();
  if (normalized) {
    lines.push(`${label}: ${normalized}`);
  }
}

function section(title: string, entries: Array<[string, string]>) {
  const lines = entries.reduce<string[]>((acc, [label, value]) => {
    pushIfValue(acc, label, value);
    return acc;
  }, []);

  if (!lines.length) {
    return "";
  }

  return [`[${title}]`, ...lines].join("\n");
}

export function buildPromptPreview(state: IntakeState) {
  const selectedExperiences = state.experiences.filter((experience) => {
    const hasContent = [
      experience.title,
      experience.type,
      experience.period,
      experience.tags,
      experience.problem,
      experience.role,
      experience.action,
      experience.result,
      experience.metrics,
      experience.learning,
    ].some((value) => value.trim());
    return experience.selected && hasContent;
  });

  const experienceSections = selectedExperiences
    .map((experience, index) =>
      section(`선택 경험 ${index + 1}`, [
        ["제목", experience.title],
        ["유형", experience.type],
        ["기간", experience.period],
        ["관련 태그", experience.tags],
        ["문제 상황", experience.problem],
        ["내 역할", experience.role],
        ["수행 행동", experience.action],
        ["결과", experience.result],
        ["수치 성과", experience.metrics],
        ["배운 점", experience.learning],
      ]),
    )
    .filter(Boolean);

  return [
    section("지원 대상", [
      ["회사명", state.target.companyName],
      ["직무명", state.target.jobTitle],
      ["산업/도메인", state.target.domain],
      ["지원 동기 핵심", state.target.motivation],
      ["강조 포인트", state.target.targetHighlights],
    ]),
    section("공고 정보", [
      ["공고 URL", state.jobPosting.url],
      ["공고 원문 요약", state.jobPosting.summary],
      ["주요 업무", state.jobPosting.responsibilities],
      ["필수 요건", state.jobPosting.requirements],
      ["우대사항", state.jobPosting.preferredQualifications],
      ["핵심 기술/키워드", state.jobPosting.keywords],
      ["기업/팀 메모", state.jobPosting.companyNotes],
      ["공고 원문", state.jobPosting.rawText],
    ]),
    section("작성 요청", [
      ["자소서 문항", state.essayRequest.essayPrompt],
      ["글자 수 제한", state.essayRequest.characterLimit],
      ["반드시 강조할 메시지", state.essayRequest.mustEmphasize],
      ["피해야 할 포인트", state.essayRequest.avoidPoints],
    ]),
    section("기본 프로필", [
      ["이름/닉네임", state.profile.name],
      ["총 경력", state.profile.careerYears],
      ["현재 상태", state.profile.currentStatus],
      ["핵심 직무 키워드", state.profile.roleKeywords],
      ["주요 기술 스택", state.profile.techStack],
      ["강점 키워드", state.profile.strengthKeywords],
      ["한 줄 자기소개", state.profile.oneLineSummary],
    ]),
    ...experienceSections,
    section("작성 조건", [
      ["선호 문체", state.writing.tone],
      ["금지 표현", state.writing.bannedPhrases],
      ["반드시 포함할 키워드", state.writing.requiredKeywords],
      ["피해야 할 톤", state.writing.avoidTone],
      ["출력 길이", state.writing.lengthPreference],
      ["문단 수", state.writing.paragraphCount],
      ["결과 개수", "3"],
    ]),
    section("현재 사용자 질문", [["질문", state.essayRequest.userQuestion]]),
  ]
    .filter(Boolean)
    .join("\n\n");
}

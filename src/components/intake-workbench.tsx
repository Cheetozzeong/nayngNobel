"use client";

import { useEffect, useState } from "react";
import { buildPromptPreview, defaultIntakeState, type IntakeState } from "@/lib/prompt";

const STORAGE_KEY = "nayng-nobel.intake.v1";

function FieldGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function SectionCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-panel rounded-[28px] p-5 sm:p-6">
      <div className="mb-5">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8f5d46]">
          {eyebrow}
        </p>
        <h2 className="section-title text-2xl leading-tight text-[#2a1c12]">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5f5045]">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function IntakeWorkbench() {
  const [state, setState] = useState<IntakeState>(defaultIntakeState);
  const [ready, setReady] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState({
          ...defaultIntakeState,
          ...JSON.parse(saved),
        });
      }
    } catch {
      // Ignore malformed local state and continue with defaults.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const preview = buildPromptPreview(state);
  const selectedCount = state.experiences.filter((experience) => experience.selected).length;
  const postingLength = state.jobPosting.rawText.trim().length;
  const questionReady = state.essayRequest.userQuestion.trim().length > 0;

  function updateSection<K extends keyof IntakeState>(
    section: K,
    patch: Partial<IntakeState[K]>,
  ) {
    setState((current) => ({
      ...current,
      [section]: {
        ...current[section],
        ...patch,
      },
    }));
  }

  function updateExperience(
    id: string,
    patch: Partial<IntakeState["experiences"][number]>,
  ) {
    setState((current) => ({
      ...current,
      experiences: current.experiences.map((experience) =>
        experience.id === id ? { ...experience, ...patch } : experience,
      ),
    }));
  }

  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(preview);
      setCopyState("done");
    } catch {
      setCopyState("error");
    }
  }

  function resetAll() {
    setState(defaultIntakeState);
    setCopyState("idle");
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        <header className="glass-panel-strong overflow-hidden rounded-[32px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="badge">Next.js</span>
                <span className="badge">Vercel Ready</span>
                <span className="badge">RAG Intake First</span>
              </div>
              <h1 className="section-title max-w-4xl text-4xl leading-[1.05] text-[#25170f] sm:text-5xl lg:text-6xl">
                자소서 초안 API를 호출하기 전에, 이번 지원 건의 맥락을 먼저 정리하는 작업대
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5d5047] sm:text-base">
                장기적으로 재사용할 사용자 자산은 RAG로 쌓고, 이번 지원 건의 공고/문항/글자 수는
                요청 단위 입력으로 분리합니다. 지금 화면은 그 경계를 실제 UI로 옮긴 첫 번째 버전입니다.
              </p>
            </div>

            <div className="grid gap-3 rounded-[26px] border border-[#d9cabc] bg-[#fff8f0] p-4 text-sm text-[#4c3b30] sm:grid-cols-3 xl:grid-cols-1">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#966149]">
                  선택 경험
                </p>
                <p className="mt-2 text-2xl font-semibold">{selectedCount}개</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#966149]">
                  공고 원문
                </p>
                <p className="mt-2 text-2xl font-semibold">{postingLength}자</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#966149]">
                  질문 준비
                </p>
                <p className="mt-2 text-2xl font-semibold">{questionReady ? "완료" : "대기"}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-6">
            <SectionCard
              eyebrow="Long-lived RAG"
              title="기본 프로필"
              description="지원 건이 달라도 반복해서 쓰일 사용자 정보를 적재합니다."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <FieldGroup label="이름 또는 닉네임">
                  <input
                    className="field"
                    value={state.profile.name}
                    onChange={(event) => updateSection("profile", { name: event.target.value })}
                  />
                </FieldGroup>
                <FieldGroup label="총 경력 연차">
                  <input
                    className="field"
                    value={state.profile.careerYears}
                    onChange={(event) =>
                      updateSection("profile", { careerYears: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="현재 상태">
                  <input
                    className="field"
                    value={state.profile.currentStatus}
                    onChange={(event) =>
                      updateSection("profile", { currentStatus: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="핵심 직무 키워드">
                  <input
                    className="field"
                    value={state.profile.roleKeywords}
                    onChange={(event) =>
                      updateSection("profile", { roleKeywords: event.target.value })
                    }
                    placeholder="예: 백엔드, AI 서비스, 데이터 파이프라인"
                  />
                </FieldGroup>
                <FieldGroup label="주요 기술 스택">
                  <input
                    className="field"
                    value={state.profile.techStack}
                    onChange={(event) =>
                      updateSection("profile", { techStack: event.target.value })
                    }
                    placeholder="예: TypeScript, Next.js, Python, FastAPI"
                  />
                </FieldGroup>
                <FieldGroup label="강점 키워드">
                  <input
                    className="field"
                    value={state.profile.strengthKeywords}
                    onChange={(event) =>
                      updateSection("profile", { strengthKeywords: event.target.value })
                    }
                    placeholder="예: 실행력, 구조화, 비용 최적화"
                  />
                </FieldGroup>
              </div>
              <div className="mt-4">
                <FieldGroup label="한 줄 자기소개">
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={state.profile.oneLineSummary}
                    onChange={(event) =>
                      updateSection("profile", { oneLineSummary: event.target.value })
                    }
                  />
                </FieldGroup>
              </div>
            </SectionCard>

            <SectionCard
              eyebrow="Per Request"
              title="지원 대상 + 작성 요청"
              description="이번 지원 건에서만 달라지는 회사/직무/문항/글자 수 제한을 분리합니다."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <FieldGroup label="회사명">
                  <input
                    className="field"
                    value={state.target.companyName}
                    onChange={(event) =>
                      updateSection("target", { companyName: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="직무명">
                  <input
                    className="field"
                    value={state.target.jobTitle}
                    onChange={(event) => updateSection("target", { jobTitle: event.target.value })}
                  />
                </FieldGroup>
                <FieldGroup label="산업/도메인">
                  <input
                    className="field"
                    value={state.target.domain}
                    onChange={(event) => updateSection("target", { domain: event.target.value })}
                  />
                </FieldGroup>
                <FieldGroup label="글자 수 제한">
                  <input
                    className="field"
                    value={state.essayRequest.characterLimit}
                    onChange={(event) =>
                      updateSection("essayRequest", { characterLimit: event.target.value })
                    }
                    placeholder="예: 800자"
                  />
                </FieldGroup>
              </div>
              <div className="mt-4 grid gap-4">
                <FieldGroup label="지원 동기 메모">
                  <textarea
                    className="field min-h-[100px] resize-y"
                    value={state.target.motivation}
                    onChange={(event) => updateSection("target", { motivation: event.target.value })}
                  />
                </FieldGroup>
                <FieldGroup label="이번 답변에서 강조할 포인트">
                  <textarea
                    className="field min-h-[100px] resize-y"
                    value={state.target.targetHighlights}
                    onChange={(event) =>
                      updateSection("target", { targetHighlights: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="자소서 문항">
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={state.essayRequest.essayPrompt}
                    onChange={(event) =>
                      updateSection("essayRequest", { essayPrompt: event.target.value })
                    }
                  />
                </FieldGroup>
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldGroup label="반드시 강조할 메시지">
                    <textarea
                      className="field min-h-[110px] resize-y"
                      value={state.essayRequest.mustEmphasize}
                      onChange={(event) =>
                        updateSection("essayRequest", { mustEmphasize: event.target.value })
                      }
                    />
                  </FieldGroup>
                  <FieldGroup label="피해야 할 포인트">
                    <textarea
                      className="field min-h-[110px] resize-y"
                      value={state.essayRequest.avoidPoints}
                      onChange={(event) =>
                        updateSection("essayRequest", { avoidPoints: event.target.value })
                      }
                    />
                  </FieldGroup>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              eyebrow="Job Posting"
              title="공고 원문과 구조화 정보"
              description="MVP에서는 URL만 받기보다 공고 원문을 붙여넣고, 핵심 항목만 별도 정리하는 방식이 가장 안정적입니다."
            >
              <div className="grid gap-4">
                <FieldGroup label="공고 URL">
                  <input
                    className="field"
                    value={state.jobPosting.url}
                    onChange={(event) => updateSection("jobPosting", { url: event.target.value })}
                    placeholder="참고용 URL"
                  />
                </FieldGroup>
                <FieldGroup label="공고 원문 붙여넣기">
                  <textarea
                    className="field min-h-[220px] resize-y"
                    value={state.jobPosting.rawText}
                    onChange={(event) =>
                      updateSection("jobPosting", { rawText: event.target.value })
                    }
                    placeholder="채용 페이지의 텍스트를 그대로 붙여넣으세요."
                  />
                </FieldGroup>
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldGroup label="공고 원문 요약">
                    <textarea
                      className="field min-h-[110px] resize-y"
                      value={state.jobPosting.summary}
                      onChange={(event) =>
                        updateSection("jobPosting", { summary: event.target.value })
                      }
                    />
                  </FieldGroup>
                  <FieldGroup label="기업/팀 메모">
                    <textarea
                      className="field min-h-[110px] resize-y"
                      value={state.jobPosting.companyNotes}
                      onChange={(event) =>
                        updateSection("jobPosting", { companyNotes: event.target.value })
                      }
                    />
                  </FieldGroup>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <FieldGroup label="주요 업무">
                    <textarea
                      className="field min-h-[140px] resize-y"
                      value={state.jobPosting.responsibilities}
                      onChange={(event) =>
                        updateSection("jobPosting", { responsibilities: event.target.value })
                      }
                    />
                  </FieldGroup>
                  <FieldGroup label="필수 요건">
                    <textarea
                      className="field min-h-[140px] resize-y"
                      value={state.jobPosting.requirements}
                      onChange={(event) =>
                        updateSection("jobPosting", { requirements: event.target.value })
                      }
                    />
                  </FieldGroup>
                  <FieldGroup label="우대사항">
                    <textarea
                      className="field min-h-[140px] resize-y"
                      value={state.jobPosting.preferredQualifications}
                      onChange={(event) =>
                        updateSection("jobPosting", {
                          preferredQualifications: event.target.value,
                        })
                      }
                    />
                  </FieldGroup>
                </div>
                <FieldGroup label="핵심 기술/키워드">
                  <input
                    className="field"
                    value={state.jobPosting.keywords}
                    onChange={(event) =>
                      updateSection("jobPosting", { keywords: event.target.value })
                    }
                    placeholder="예: LLM, RAG, 데이터 분석, 협업"
                  />
                </FieldGroup>
              </div>
            </SectionCard>

            <SectionCard
              eyebrow="Long-lived RAG"
              title="경험 라이브러리"
              description="여기서는 우선 2개의 경험 카드만 두고, 선택된 카드만 프롬프트 미리보기에 반영합니다."
            >
              <div className="space-y-4">
                {state.experiences.map((experience, index) => (
                  <article
                    key={experience.id}
                    className="rounded-[24px] border border-[#dccfc1] bg-[#fffaf4] p-4"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#94634a]">
                          Experience {index + 1}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-[#2d1f16]">
                          선택형 경험 카드
                        </h3>
                      </div>
                      <label className="inline-flex items-center gap-2 rounded-full bg-[#f6e7db] px-3 py-2 text-sm font-medium text-[#5f4130]">
                        <input
                          type="checkbox"
                          checked={experience.selected}
                          onChange={(event) =>
                            updateExperience(experience.id, { selected: event.target.checked })
                          }
                        />
                        이번 요청에 포함
                      </label>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <FieldGroup label="경험 제목">
                        <input
                          className="field"
                          value={experience.title}
                          onChange={(event) =>
                            updateExperience(experience.id, { title: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="경험 유형">
                        <input
                          className="field"
                          value={experience.type}
                          onChange={(event) =>
                            updateExperience(experience.id, { type: event.target.value })
                          }
                          placeholder="예: 프로젝트, 인턴, 수상"
                        />
                      </FieldGroup>
                      <FieldGroup label="기간">
                        <input
                          className="field"
                          value={experience.period}
                          onChange={(event) =>
                            updateExperience(experience.id, { period: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="관련 태그">
                        <input
                          className="field"
                          value={experience.tags}
                          onChange={(event) =>
                            updateExperience(experience.id, { tags: event.target.value })
                          }
                          placeholder="예: backend, AI, 협업"
                        />
                      </FieldGroup>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <FieldGroup label="문제 상황">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.problem}
                          onChange={(event) =>
                            updateExperience(experience.id, { problem: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="내 역할">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.role}
                          onChange={(event) =>
                            updateExperience(experience.id, { role: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="수행 행동">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.action}
                          onChange={(event) =>
                            updateExperience(experience.id, { action: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="결과">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.result}
                          onChange={(event) =>
                            updateExperience(experience.id, { result: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="수치 성과">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.metrics}
                          onChange={(event) =>
                            updateExperience(experience.id, { metrics: event.target.value })
                          }
                        />
                      </FieldGroup>
                      <FieldGroup label="배운 점">
                        <textarea
                          className="field min-h-[120px] resize-y"
                          value={experience.learning}
                          onChange={(event) =>
                            updateExperience(experience.id, { learning: event.target.value })
                          }
                        />
                      </FieldGroup>
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              eyebrow="Output Rules"
              title="문체 및 결과 조건"
              description="프롬프트 실패율을 줄이기 위해 답변 스타일과 제약 조건을 먼저 고정합니다."
            >
              <div className="grid gap-4 md:grid-cols-3">
                <FieldGroup label="선호 문체">
                  <select
                    className="field"
                    value={state.writing.tone}
                    onChange={(event) => updateSection("writing", { tone: event.target.value })}
                  >
                    <option value="담백함">담백함</option>
                    <option value="성과 중심">성과 중심</option>
                    <option value="진정성 중심">진정성 중심</option>
                  </select>
                </FieldGroup>
                <FieldGroup label="출력 길이">
                  <select
                    className="field"
                    value={state.writing.lengthPreference}
                    onChange={(event) =>
                      updateSection("writing", { lengthPreference: event.target.value })
                    }
                  >
                    <option value="짧게">짧게</option>
                    <option value="보통">보통</option>
                    <option value="길게">길게</option>
                  </select>
                </FieldGroup>
                <FieldGroup label="문단 수">
                  <select
                    className="field"
                    value={state.writing.paragraphCount}
                    onChange={(event) =>
                      updateSection("writing", { paragraphCount: event.target.value })
                    }
                  >
                    <option value="1">1문단</option>
                    <option value="2">2문단</option>
                    <option value="3">3문단</option>
                  </select>
                </FieldGroup>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <FieldGroup label="금지 표현">
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={state.writing.bannedPhrases}
                    onChange={(event) =>
                      updateSection("writing", { bannedPhrases: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="반드시 포함할 키워드">
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={state.writing.requiredKeywords}
                    onChange={(event) =>
                      updateSection("writing", { requiredKeywords: event.target.value })
                    }
                  />
                </FieldGroup>
                <FieldGroup label="피해야 할 톤">
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={state.writing.avoidTone}
                    onChange={(event) =>
                      updateSection("writing", { avoidTone: event.target.value })
                    }
                  />
                </FieldGroup>
              </div>
              <div className="mt-4">
                <FieldGroup label="현재 사용자 질문">
                  <textarea
                    className="field min-h-[120px] resize-y"
                    value={state.essayRequest.userQuestion}
                    onChange={(event) =>
                      updateSection("essayRequest", { userQuestion: event.target.value })
                    }
                    placeholder="예: 위 공고의 백엔드 직무 지원동기를 800자 이내로 3가지 방향으로 작성해줘."
                  />
                </FieldGroup>
              </div>
            </SectionCard>
          </div>

          <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
            <section className="glass-panel-strong rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8f5d46]">
                    Prompt Preview
                  </p>
                  <h2 className="section-title text-2xl text-[#26180f]">API 호출 직전 TXT</h2>
                </div>
                <div className="flex gap-2">
                  <button className="accent-button px-4 py-2 text-sm font-semibold" onClick={copyPreview}>
                    {copyState === "done" ? "복사됨" : "미리보기 복사"}
                  </button>
                  <button className="muted-button px-4 py-2 text-sm font-semibold" onClick={resetAll}>
                    초기화
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#5f5045]">
                서버 API를 붙이기 전까지는 이 미리보기 문자열이 가장 중요한 기준입니다. 여기에
                들어가는 구조가 이후 `/api/generate` 입력 포맷이 됩니다.
              </p>
              <pre className="mt-5 max-h-[740px] overflow-auto rounded-[24px] bg-[#241913] p-4 text-xs leading-6 text-[#f7ede4] sm:text-[13px]">
                {preview || "아직 입력된 항목이 없습니다. 좌측 패널을 채우면 여기에 최종 TXT가 조합됩니다."}
              </pre>
            </section>

            <section className="glass-panel rounded-[28px] p-5 sm:p-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8f5d46]">
                Build Notes
              </p>
              <h2 className="section-title text-2xl text-[#26180f]">현재 구현 범위</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#5f5045]">
                <li>로컬 저장소 기반 사전 입력 폼 저장</li>
                <li>공고 원문 + 구조화 필드 동시 관리</li>
                <li>경험 카드 선택 여부에 따른 미리보기 반영</li>
                <li>배포 가능한 `Next.js + Vercel` 기본 골격 완료</li>
              </ul>
            </section>

            <section className="glass-panel rounded-[28px] p-5 sm:p-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8f5d46]">
                Next Step
              </p>
              <h2 className="section-title text-2xl text-[#26180f]">다음 구현 후보</h2>
              <ol className="mt-4 space-y-3 text-sm leading-6 text-[#5f5045]">
                <li>1. `/api/generate` 라우트 추가</li>
                <li>2. OpenAI API 키 환경변수 연결</li>
                <li>3. 경험 라이브러리 검색/추가 UI 확장</li>
                <li>4. 생성 결과 3안 렌더링 및 복사/export 추가</li>
              </ol>
            </section>

            <section className="glass-panel rounded-[28px] p-5 sm:p-6">
              <p className="text-sm leading-6 text-[#5f5045]">
                {ready
                  ? "현재 입력값은 브라우저 로컬 저장소에 자동 저장됩니다."
                  : "브라우저 저장소에서 입력값을 불러오는 중입니다."}
              </p>
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}

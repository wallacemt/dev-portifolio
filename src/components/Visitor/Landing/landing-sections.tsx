import { cache, type ComponentType, type ReactNode } from "react";
import { Abbout } from "@/components/Visitor/Abbout";
import { getAllBadges } from "@/services/badgeApi";
import { getAllCertifications } from "@/services/certificationApi";
import { getFormations } from "@/services/formationApi";
import { attachGithubRecency } from "@/services/landingExtra";
import { getPublicInterests } from "@/services/interestsPublic";
import { getAllProjects } from "@/services/projects";
import { getService } from "@/services/servicesApi";
import { getPublicReviews } from "@/services/reviewsPublic";
import { getPublicExperiences } from "@/services/timeline";
import { getUiTexts, LANDING_FALLBACK, type LandingTexts } from "@/services/uiTexts";
import { getYoutubeVideos } from "@/services/youtube";
import type { HeroTexts } from "../Hero/scene-texts";
import type { OwnerResponse } from "@/types/owner";
import { tallySkillsByProject } from "@/utilis/skill-project-count";
import type { Cue } from "../Radio/cues";
import { HandBackdrop, RibbonsBackdrop, ShoreBackdrop, StaffBackdrop, WindowLightBackdrop } from "./backdrops";
import { AwardsSection } from "./_components/awards-section";
import { BeyondCodeSection } from "./_components/beyond-code-section";
import { FeaturedProjectsSection } from "./_components/featured-projects-section";
import { JourneySection } from "./_components/journey-section";
import { LandingCtaSection } from "./_components/landing-cta-section";
import { CtaSkeleton, FeaturedProjectsSkeleton, SkillsHighlightsSkeleton, StatsStripSkeleton } from "./_components/landing-extras-skeleton";
import { LandingStatsSection } from "./_components/landing-stats-section";
import { LatestVideoSection } from "./_components/latest-video-section";
import { ReviewsSection } from "../Reviews/Clothesline";
import { SectionRetry } from "./_components/section-retry";
import { SkillsHighlightsSection } from "./_components/skills-highlights-section";
import { journeySteps } from "./journey";

export interface LandingSectionProps {
  owner: OwnerResponse;
  language: string;
}

export interface LandingSection {
  id: string;
  /** Busca os próprios dados. Devolver `null` esconde a seção. */
  Component: ComponentType<LandingSectionProps>;
  Skeleton?: ComponentType;
}

/** Uma busca de textos por renderização, mesmo com várias seções pedindo. */
const landingTexts = cache(async (language: string): Promise<LandingTexts> => ({
  ...LANDING_FALLBACK,
  ...(await getUiTexts<LandingTexts>("landing", language)),
}));

/** Se os dados falharem, só esta seção mostra o aviso; as outras seguem normais. */
async function withRetry<T>(
  language: string,
  message: keyof LandingTexts,
  load: () => Promise<T>,
  render: (data: T, texts: LandingTexts) => ReactNode,
) {
  const texts = await landingTexts(language).catch(() => null);
  if (!texts) return null;
  try {
    return render(await load(), texts);
  } catch (error) {
    console.error(`Landing section failed (${message}):`, error);
    return <SectionRetry message={texts[message]} retryLabel={texts.retry} />;
  }
}

/** Uma tela da landing. Quase sempre com uma seção; duas quando são curtas e se completam. */
export interface LandingPanel {
  id: string;
  /** Âncora dos links (`#projetos`). */
  anchor?: string;
  /** Ocupa a largura toda, sem margens. */
  bleed?: boolean;
  /** Fundo próprio (backdrops.tsx). */
  Backdrop?: ComponentType;
  /** Som do lugar, para quem ligou o som do site (Radio/cues.ts). */
  cue?: Cue;
  sections: LandingSection[];
}

/**
 * Ordem das telas da landing. Para adicionar, tirar ou reordenar, mexa só nesta lista.
 * Passo a passo: docs/landing.md
 */
export const LANDING_PANELS: LandingPanel[] = [
  {
    id: "projects",
    anchor: "projetos",
    cue: "cinema",
    bleed: true,
    sections: [
      {
        id: "projects",
        Skeleton: FeaturedProjectsSkeleton,
        Component: ({ language }) =>
          withRetry(language, "projectsError", () => attachGithubRecency(language), (projects, texts) =>
            projects.length ? <FeaturedProjectsSection projects={projects} texts={texts} /> : null,
          ),
      },
    ],
  },
  { id: "about", anchor: "sobre", bleed: true, cue: "portrait", sections: [{ id: "about", Component: Abbout }] },
  {
    id: "journey",
    anchor: "trajetoria",
    Backdrop: StaffBackdrop,
    cue: "score",
    sections: [
      {
        id: "journey",
        Component: ({ language }) =>
          withRetry(
            language,
            "sectionError",
            () => Promise.all([getPublicExperiences(language), getFormations(language)]),
            ([{ items, texts: labels }, { formations, texts: study }], texts) => {
              const steps = journeySteps(items, formations, ({ type, modality }) =>
                [labels.type[type], modality && labels.modality[modality]].filter(Boolean).join(", "),
              );
              return steps.length ? (
                <JourneySection
                  steps={steps}
                  now={new Date().toISOString().slice(0, 7)}
                  texts={texts}
                  experienceTexts={labels}
                  certificateLabel={study.formationStatsText.certificationText}
                  language={language}
                />
              ) : null;
            },
          ),
      },
      {
        id: "stats",
        Skeleton: StatsStripSkeleton,
        Component: ({ language }) =>
          withRetry(language, "statsError", () => getFormations(language), ({ formations, texts }) =>
            formations.length ? <LandingStatsSection formations={formations} texts={texts.stats} language={language} /> : null,
          ),
      },
    ],
  },
  {
    id: "awards",
    anchor: "certificacoes",
    Backdrop: RibbonsBackdrop,
    cue: "bells",
    sections: [
      {
        id: "awards",
        Component: ({ language }) =>
          withRetry(
            language,
            "sectionError",
            () => Promise.all([getAllCertifications(language), getAllBadges(language)]),
            ([{ certifications, texts: labels }, { badges, texts: seals }], texts) => {
              const valid = certifications.filter(({ expirationDate }) => !expirationDate || Date.parse(expirationDate) > Date.now()).slice(0, 4);
              return valid.length || badges.length ? (
                <AwardsSection certifications={valid} badges={badges.slice(0, 5)} texts={texts} certificationTexts={labels} badgesTitle={seals.title} language={language} />
              ) : null;
            },
          ),
      },
    ],
  },
  {
    id: "skills",
    anchor: "skills",
    Backdrop: HandBackdrop,
    cue: "strings",
    sections: [
      {
        id: "skills",
        Skeleton: SkillsHighlightsSkeleton,
        Component: ({ language }) =>
          withRetry(language, "skillsError", () => getAllProjects(language), ({ projects }, texts) => {
            const skills = tallySkillsByProject(projects).slice(0, 9);
            return skills.length ? <SkillsHighlightsSection skills={skills} texts={texts} /> : null;
          }),
      },
    ],
  },
  {
    id: "video",
    bleed: true,
    cue: "television",
    sections: [
      {
        id: "video",
        Component: ({ language }) =>
          withRetry(language, "videoError", () => getYoutubeVideos(4), (videos, texts) =>
            videos?.length ? <LatestVideoSection videos={videos} texts={texts} /> : null,
          ),
      },
    ],
  },
  {
    id: "beyond-code",
    anchor: "alem-do-codigo",
    Backdrop: WindowLightBackdrop,
    sections: [
      {
        id: "beyond-code",
        // Conteúdo complementar: se falhar, some sem aviso.
        Component: async ({ language }) => {
          const [interests, texts] = await Promise.all([
            getPublicInterests(language).catch((error) => {
              console.error("Landing section failed (interests):", error?.message);
              return null;
            }),
            landingTexts(language).catch(() => LANDING_FALLBACK),
          ]);
          return interests && (interests.now.length || interests.favorites.length || interests.others?.length) ? <BeyondCodeSection {...interests} pauseLabel={texts.photosPause} playLabel={texts.photosPlay} /> : null;
        },
      },
    ],
  },
  {
    id: "reviews",
    anchor: "recados",
    Backdrop: ShoreBackdrop,
    cue: "clothesline",
    sections: [
      {
        id: "reviews",
        // Some sem aviso se a API ainda não tiver a rota.
        Component: async ({ language }) => {
          const data = await getPublicReviews(language).catch((error) => {
            console.error("Landing section failed (reviews):", error?.message);
            return null;
          });
          return data ? <ReviewsSection {...data} language={language} /> : null;
        },
      },
    ],
  },
  {
    id: "contact",
    anchor: "contato",
    cue: "street",
    bleed: true,
    sections: [
      {
        id: "contact",
        Skeleton: CtaSkeleton,
        Component: ({ language, owner }) =>
          withRetry(
            language,
            "sectionError",
            () => Promise.all([getService(language), getUiTexts<HeroTexts>("hero", language)]),
            ([{ texts }, hero], landing) =>
              texts.cta ? <LandingCtaSection texts={texts} owner={owner} hero={hero} landing={landing} language={language} /> : null,
          ),
      },
    ],
  },
];

// =============================================================================
// Central content file — edit anything here to update the site.
// Sources: Academic CV (May 2026), Google Scholar (user=o2RGCNQAAAAJ), profile README.
// =============================================================================

export type PublicationKind = 'Journal' | 'Conference' | 'Preprint';

export interface Publication {
  id: string;
  title: string;
  authors: string;          // Use ** around author name to bold (e.g., "**H Lee**").
  venue: string;
  year: number;
  month?: string;
  kind: PublicationKind;
  selected?: boolean;
  abstract?: string;
  links?: {
    pdf?: string;
    code?: string;
    publisher?: string;
    arxiv?: string;
  };
  badge?: string;           // e.g. "Co-first author", "Corresponding author", "Top-tier"
  citations?: number;
}

// The ASCII drawings. Their geometry lives in src/ascii; only the text
// alternatives are copy.
export type DrawingId = 'heart' | 'capsule' | 'saddle' | 'brain' | 'coronary' | 'eye';
// The colour a project floods the page with; the shades live in src/ascii/stains.ts.
export type StainId = 'amber' | 'green' | 'cobalt' | 'crimson' | 'eosin';

export interface Project {
  id: string;
  title: string;
  // Home page: a shorter title and description, the drawing that stands for the
  // project, up to four keywords set around it, and one true figure if public.
  shortTitle?: string;
  summary?: string;
  drawing: DrawingId;
  stain: StainId;
  keywords: string[];
  // Switches the drawing between the outcomes a project covers.
  outcomes?: { label: string; drawing: DrawingId }[];
  figure?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
    kind: 'screen' | 'chart' | 'image';
  };
  subtitle?: string;
  period?: string;          // e.g. "2025 – 2026"
  status?: string;          // e.g. "Deployed", "Ongoing", "Published"
  featured?: boolean;       // Shown in the home "Selected Works" section; the
                            // rest appear only on the /projects index page.
  mediaFit?: 'cover' | 'contain'; // 'contain' for charts/graphs — rendered on a
                            // white background with inner padding instead of
                            // being cropped to fill the 16:10 frame.
  mediaKind?: 'clinical' | 'research' | 'product';
  mediaLabel?: string;
  collaboration?: string;
  description: string;
  metrics?: { label: string; value: string }[];
  stack: string[];
  links?: { label: string; href: string }[];
  // Structured case-study body for the detail page, in the order a research
  // reviewer reads: problem → contribution → data → method → evaluation →
  // result → limitations. Falls back to `description` when absent.
  caseStudy?: { heading: string; body: string }[];
  // Detail-page gallery (route: #/project/<id>). Click opens a lightbox
  // showing the image with its short caption.
  gallery?: {
    src: string;
    alt: string;
    caption: string;
    label?: string;
    summary?: string;
  }[];
}

// One plate of the hero "Clinical Evidence Stack" — a layer of the QCA pipeline
// shown as a lightbox plane. `src` points at an existing research artifact; the
// crop of that artifact is a presentation detail and lives in the component.
export interface EvidenceLayer {
  id: 'segment' | 'measure' | 'check';
  label: string;      // mono plate label, e.g. "SEGMENT"
  title: string;      // control-button text
  meta: string;       // short mono readout on the plate header
  caption: string;
  alt: string;
  src: string;
}

export interface ExperienceItem {
  role: string;
  org: string;
  location?: string;
  period: string;
  bullets: string[];
}

export interface ContactLink {
  label: string;
  href: string;
  icon: 'mail' | 'github' | 'linkedin' | 'scholar' | 'orcid';
}

export interface NewsItem {
  date: string;       // ISO YYYY-MM
  text: string;
  href?: string;
  title?: string;     // Optional headline — used by the spotlight callout.
  highlight?: boolean; // Render as the spotlight banner instead of a timeline row.
}

// -----------------------------------------------------------------------------
// PROFILE
// -----------------------------------------------------------------------------

// Single source for every stat surface: status bar, hero credential line, and
// publications header. `publications` is the CV count of peer-reviewed journal
// articles (Dec 2026) and matches the list below; citations and h-index are
// Google Scholar totals read on 2026-07-22. The meta descriptions in index.html
// repeat the article count — keep them in sync.
export const scholarTotals = {
  publications: 24,
  citations: 572,
  hIndex: 13,
} as const;

export const profile = {
  name: 'Hojae Lee',
  role: 'AI Engineer & Researcher: LLM Agents, Multimodal AI, Healthcare',
  affiliation: '',
  location: 'Seoul, Republic of Korea',
  email: 'iceanon1@gmail.com',
  cvUrl: '/cv.pdf',
  avatarUrl: '/portrait.png',
  displayTitle: 'Healthcare AI,\nApplied Differently.',
  traits: ['Clinical', 'Reliable', 'Builder', 'Researcher', 'Mathematical', 'Human-centered'],
  // One-line research thesis — the static hero headline.
  thesis: 'I build clinical AI whose measurements and reasoning a clinician can inspect.',
  // Short, one-line availability status — rendered as a chip in the hero.
  status: 'Open to multimodal clinical-AI research roles',
  // Two-sentence hero bio — concrete, evidence-first. The stats line carries
  // the numbers, so this stays prose-light.
  shortBio:
    'From `LLM agents` that tie each assessment to cited evidence to `coronary-angiography` measurement, I build systems where a hallucinated fact or a mis-measured vessel could mislead a decision — so both the number and the reasoning behind it have to hold up. My background is in *mathematics* (Korea University), and I work at the point where a model\'s output has to be trusted by a clinician, not just score well.',
  // One-line proof bar rendered under the hero stats — proper nouns over adjectives.
  credibility: [
    'The Lancet Regional Health',
    'JAMA Network Open',
    'JMIR',
    'Scientific Reports',
    'University of Toronto',
    'Asan Medical Center',
  ],
  longBio: [
    'My research focuses on two problems where wrong answers have consequences: automated coronary vessel analysis, where a mis-measured diameter can alter a treatment decision, and LLM reliability in scientific Q&A, where a hallucinated fact can mislead the person relying on it. Both problems share a common question: how do you make a learned system behave as if it understands the rules, not just the patterns?',
    'I have published 24 peer-reviewed journal articles (6 as first or co-first author, 1 as co-corresponding author; 572 citations, h-index 13) in venues including The Lancet Regional Health, JMIR, and Scientific Reports.',
    'As a fully funded MSIT/IITP government fellow, I conducted applied AI research at the University of Toronto, in collaboration with the MIT ChatTutor team — implementing `PEFT` and soft prompting with 0.78–0.94% of full fine-tuning’s trainable parameters (200k vs. 20–25M), then extending the system with a physics ontology-based `KG-RAG` pipeline grounded in Chain-of-Knowledge. The parameter-efficient model improved on lightweight baselines but remained below full fine-tuning.',
    'Across both problems my method is the same: rather than reaching for the newest technique, I first ask whether it actually fits the problem, then verify it with experiments. My mathematics background is the engine of this: it lets me reason about *why* a model\'s output should be trusted, not just whether it scores well. I want to build AI systems that people can check and rely on in real work.',
  ],
  // Research-approach statement (Pranav-style "how I work" block).
  approach: [
    'I treat a new method as a hypothesis, not a default. Before adopting the latest architecture I check whether it fits the actual constraint — then settle the question with an experiment rather than a citation.',
    'My training in mathematics is what makes this rigorous: it lets me read the mechanics of an `XAI` method like `SHAP` and judge how far an output can be trusted, instead of taking a saliency map at face value.',
    'And I build for the clinic. A radiologist asks whether a measurement is clinically valid; I ask why the model produced it. Holding both views at once — and connecting them — is, to me, the real work of an explainable-AI researcher.',
  ],
  interests: [
    'Quantitative Coronary Angiography',
    'Clinical Outcome Prediction',
    'Mental Health & Addiction Risk Modeling',
    'Epidemiology & XAI',
    'LLM Fine-tuning · PEFT · KG-RAG',
    'Knowledge Graphs & Schema Design',
    'Multimodal Medical AI',
  ],
  education: [
    {
      degree: 'M.S., Department of Regulatory Science',
      org: 'Kyung Hee University · GPA 4.25/4.3',
      period: 'Mar 2023 – Feb 2025',
      detail: 'Thesis: ML-based suicidal ideation prediction validated across 3 independent worldwide cohorts',
    },
    {
      degree: 'Applied AI Program',
      org: 'University of Toronto',
      period: 'Dec 2023 – Jul 2024',
      detail: 'Hosted by Dept. of Mechanical & Industrial Engineering',
    },
    {
      degree: 'B.S. in Mathematics',
      org: 'Korea University',
      period: '2016 – 2023',
    },
  ],
  highlights: [
    { label: 'Publications', value: String(scholarTotals.publications) },
    { label: 'Citations', value: String(scholarTotals.citations) },
    { label: 'h-index', value: String(scholarTotals.hIndex) },
  ],
};

// Default document title; index.html repeats it for the first paint and crawlers.
export const siteTitle = `${profile.name} — ${profile.role}`;

// Console status-bar facts (Direction v2). lastSync must stay truthful —
// update it when content meaningfully changes.
export const consoleMeta = {
  node: 'hjl777.github.io',
  auth: 'GUEST',
  lastSync: '2026-12-27',
  labels: {
    node: 'NODE',
    auth: 'AUTH',
    pubs: 'PUBS',
    hIndex: 'H',
    sync: 'LAST.SYNC',
  },
};

export const siteCopy = {
  skip: 'Skip to projects',
  nav: { work: 'Work', papers: 'Papers', experience: 'Experience', about: 'About', contact: 'Contact' },
  toDark: 'Dark mode',
  toLight: 'Light mode',
  keywordsLabel: 'Keywords',
  stain: 'Show color',
  wash: 'Hide color',
  projects: {
    allCta: 'All projects',
    caseStudyLabel: 'Case study',
    outcomesLabel: 'Outcome shown in the drawing',
  },
  publications: {
    title: 'Selected papers',
    intro: `${scholarTotals.publications} peer-reviewed journal articles: 7 clinical prediction modeling studies and 17 epidemiological studies.`,
    scholarCta: 'Full record on Google Scholar',
    showAll: `Show all ${scholarTotals.publications} articles`,
    showSelected: 'Show selected papers only',
  },
  experience: {
    title: 'Experience',
    cvCta: 'Full CV (PDF)',
    educationLabel: 'Education',
    honorsLabel: 'Honors and awards',
  },
  about: {
    title: 'About',
    portraitAlt: 'Hojae Lee in profile, wearing glasses and a suit, drawn in text characters.',
    practiceLabel: 'Areas of practice',
  },
  news: { title: 'Recent updates' },
  contact: { title: 'Contact' },
} as const;

// Text alternatives for the ASCII drawings.
export const drawings: Record<DrawingId, string> = {
  heart:
    'A human heart seen from the front, drawn in text characters, with the coronary arteries marked.',
  capsule:
    'A drug capsule opened in two, its granules between the halves, drawn in text characters.',
  saddle: 'A saddle surface with its coordinate grid, drawn in text characters.',
  brain:
    'A human brain from the side with its folds, cerebellum and brainstem, drawn in text characters.',
  coronary:
    'The coronary artery tree without the heart, rising to the root of the aorta, drawn in text characters.',
  eye: 'A human eye cut in half to show the lens, the retinal vessels and the optic nerve, drawn in text characters.',
};

// -----------------------------------------------------------------------------
// PUBLICATIONS
// 24 peer-reviewed journal articles. Selected = featured on default view.
// Bold the author with ** … **.
// -----------------------------------------------------------------------------
export const publications: Publication[] = [
  {
    id: 'pub-lancet-ckm-2025',
    title:
      'Long-term trends in the prevalence of cardiovascular-kidney-metabolic syndrome in South Korea, 2011–2021: a representative longitudinal serial study',
    authors:
      'Y Yim, JE Lee, Y Son, S Kim, **H Lee**, S Lee, W Jang, H Cho, et al.',
    venue: 'The Lancet Regional Health – Western Pacific',
    year: 2025,
    month: 'Jan',
    kind: 'Journal',
    selected: true,
    badge: 'Top-tier',
    citations: 39,
    abstract:
      'A nationally representative longitudinal serial study (KNHANES, 2011–2021) quantifying decade-long trends in cardiovascular-kidney-metabolic syndrome across age, sex, and socioeconomic strata in South Korea.',
    links: { publisher: 'https://www.thelancet.com/journals/lanwpc/article/PIIS2666-6065(25)00011-2/fulltext' },
  },
  {
    id: 'pub-jmir-neurodeg-2024',
    title:
      'Machine Learning–Based Prediction of Neurodegenerative Disease in Patients With Type 2 Diabetes by Derivation and Validation in 2 Independent Korean Cohorts',
    authors:
      'H Sang*, **H Lee***, J Park, S Kim, HG Woo, A Koyanagi, L Smith, S Lee, et al.',
    venue: 'Journal of Medical Internet Research',
    year: 2024,
    month: 'Oct',
    kind: 'Journal',
    selected: true,
    badge: 'Co-first author',
    citations: 9,
    abstract:
      'Derived and externally validated gradient-boosted and survival models for incident neurodegenerative disease in T2D patients across two independent Korean cohorts, with SHAP-based clinician-interpretable outputs.',
    links: { publisher: 'https://www.jmir.org/2024/1/e56922/' },
  },
  {
    id: 'pub-scirep-cvd-2024',
    title:
      'Prediction model for cardiovascular disease in patients with diabetes using machine learning derived and validated in two independent Korean cohorts',
    authors:
      'H Sang*, **H Lee***, M Lee, J Park, S Kim, HG Woo, M Rahmati, A Koyanagi, et al.',
    venue: 'Scientific Reports',
    year: 2024,
    kind: 'Journal',
    selected: true,
    badge: 'Co-first author',
    citations: 29,
    abstract:
      'A random-forest CVD risk model for diabetic patients, derived and externally validated across two independent Korean cohorts with clinician-interpretable XAI outputs.',
    links: { publisher: 'https://www.nature.com/articles/s41598-024-63798-y' },
  },
  {
    id: 'pub-scirep-smoking-2024',
    title:
      'National prevalence of smoking among adolescents at tobacco tax increase and COVID-19 pandemic in South Korea, 2005–2022',
    authors:
      'S Hong*, S Woo*, S Kim, J Park, M Lee, S Kim, A Koyanagi, L Smith, … J Oh¶, **H Lee¶**, DK Yon¶',
    venue: 'Scientific Reports',
    year: 2024,
    month: 'Apr',
    kind: 'Journal',
    badge: 'Co-corresponding author',
    citations: 16,
    abstract:
      'Nationwide serial analysis of adolescent smoking prevalence (KYRBS, 2005–2022), quantifying the impact of the 2015 tobacco tax hike and the COVID-19 pandemic on age- and sex-specific trajectories.',
    links: { publisher: 'https://www.nature.com/articles/s41598-024-58446-4' },
  },
  {
    id: 'pub-scirep-atopic-2024',
    title:
      'National prevalence of atopic dermatitis in Korean adolescents from 2009 to 2022',
    authors:
      'M Kattih*, **H Lee***, H Jo*, J Jeong*, H Kim*, J Park*, H Yang, A Nguyen, HJ Kim, et al.',
    venue: 'Scientific Reports',
    year: 2024,
    month: 'May',
    kind: 'Journal',
    selected: true,
    badge: 'Co-first author',
    citations: 6,
    abstract:
      'A 13-year nationally representative serial study of atopic-dermatitis prevalence in Korean adolescents, with sub-population trends and pandemic-era shifts.',
    links: { publisher: 'https://www.nature.com/articles/s41598-024-62475-4' },
  },
  {
    id: 'pub-jmir-suicidality-2024',
    title:
      'Machine Learning–Based Prediction of Suicidality in Adolescents with Allergic Rhinitis: Derivation and Validation in 2 Independent Nationwide Cohorts',
    authors:
      '**H Lee***, JK Cho*, J Park*, H Lee*, G Fond, L Boyer, HJ Kim, S Park, W Cho, et al.',
    venue: 'Journal of Medical Internet Research',
    year: 2024,
    kind: 'Journal',
    selected: true,
    badge: 'Co-first author',
    citations: 33,
    abstract:
      'Derived a tree-ensemble suicidality risk model in adolescents with allergic rhinitis and externally validated it on an independent nationwide cohort, with calibration and SHAP-based feature attribution.',
    links: { publisher: 'https://www.jmir.org/2024/1/e51473' },
  },
  {
    id: 'pub-jmir-suicidal-thinking-2024',
    title:
      'Machine Learning–Based Prediction of Suicidal Thinking in Adolescents by Derivation and Validation in 3 Independent Worldwide Cohorts',
    authors:
      'H Kim*, Y Son*, **H Lee***, J Kang, A Hammoodi, Y Choi, HJ Kim, H Lee, et al.',
    venue: 'Journal of Medical Internet Research',
    year: 2024,
    kind: 'Journal',
    badge: 'Co-first author',
    citations: 30,
    abstract:
      'Algorithm development and tri-cohort external validation (Korea, Norway, USA) of an ML model for adolescent suicidal ideation — the basis of the author’s M.S. thesis.',
    links: { publisher: 'https://www.jmir.org/2024/1/e55913' },
  },
  {
    id: 'pub-jmir-substance-2025',
    title:
      'Machine Learning–Based Prediction of Substance Use in Adolescents in Three Independent Worldwide Cohorts',
    authors:
      'S Kim, H Kim, S Kim, **H Lee**, A Hammoodi, Y Choi, HJ Kim, L Smith, et al.',
    venue: 'Journal of Medical Internet Research',
    year: 2025,
    month: 'Feb',
    kind: 'Journal',
    citations: 9,
    abstract:
      'Cross-national ML prediction of adolescent substance use, derived and validated across three independent worldwide cohorts.',
    links: { publisher: 'https://www.jmir.org/2025/1/e62805' },
  },
  {
    id: 'pub-jmir-medinfo-retinopathy-2025',
    title:
      'Development and Validation of a Machine Learning Algorithm for Predicting Diabetes Retinopathy in Patients With Type 2 Diabetes',
    authors:
      'S Kim, J Park, Y Son, **H Lee**, S Woo, M Lee, H Lee, H Sang, DK Yon, et al.',
    venue: 'JMIR Medical Informatics',
    year: 2025,
    kind: 'Journal',
    citations: 10,
  },
  {
    id: 'pub-eclinicalmed-aih-2023',
    title:
      'Global incidence and prevalence of autoimmune hepatitis, 1970–2022: a systematic review and meta-analysis',
    authors:
      'JW Hahn, HR Yang, JS Moon, JY Chang, K Lee, GA Kim, M Rahmati, … **H Lee**, et al.',
    venue: 'EClinicalMedicine (The Lancet Group)',
    year: 2023,
    kind: 'Journal',
    citations: 111,
  },
  {
    id: 'pub-jtravelmed-mpox-2023',
    title:
      'Viral load dynamics and shedding kinetics of mpox infection: a systematic review and meta-analysis',
    authors:
      'H Kim, R Kwon, **H Lee**, SW Lee, M Rahmati, A Koyanagi, L Smith, MS Kim, et al.',
    venue: 'Journal of Travel Medicine',
    year: 2023,
    kind: 'Journal',
    citations: 51,
  },
  {
    id: 'pub-jama-hygiene-2023',
    title:
      'Hand and Oral Hygiene Practices of South Korean Adolescents Before and During the COVID-19 Pandemic',
    authors:
      'J Oh, M Lee, **H Lee**, H Yang, J Park, M Rahmati, A Koyanagi, L Smith, et al.',
    venue: 'JAMA Network Open',
    year: 2023,
    kind: 'Journal',
    citations: 35,
  },
  {
    id: 'pub-ajp-depression-2023',
    title:
      'National trends in depression and suicide attempts and COVID-19 pandemic-related factors, 1998–2021: A nationwide study in South Korea',
    authors:
      'J Kang, J Park, **H Lee**, M Lee, S Kim, A Koyanagi, L Smith, MS Kim, et al.',
    venue: 'Asian Journal of Psychiatry',
    year: 2023,
    kind: 'Journal',
    citations: 31,
  },
  {
    id: 'pub-scirep-htn-2023',
    title:
      'Trends in hypertension prevalence, awareness, treatment, and control in South Korea, 1998–2021: a nationally representative serial study',
    authors:
      'M Lee, **H Lee**, J Park, HJ Kim, R Kwon, SW Lee, S Kim, A Koyanagi, et al.',
    venue: 'Scientific Reports',
    year: 2023,
    kind: 'Journal',
    citations: 19,
  },
  {
    id: 'pub-scirep-ra-2023',
    title:
      'National trends in rheumatoid arthritis and osteoarthritis prevalence in South Korea, 1998–2021',
    authors:
      'J Park, M Lee, **H Lee**, HJ Kim, R Kwon, H Yang, SW Lee, S Kim, et al.',
    venue: 'Scientific Reports',
    year: 2023,
    kind: 'Journal',
    citations: 18,
  },
  {
    id: 'pub-iaai-rhinitis-2024',
    title:
      'National Trends in Allergic Rhinitis and Chronic Rhinosinusitis and COVID-19 Pandemic-Related Factors in South Korea, from 1998 to 2021',
    authors:
      '**H Lee**, J Park, M Lee, HJ Kim, M Kim, R Kwon, SW Lee, A Koyanagi, et al.',
    venue: 'International Archives of Allergy and Immunology',
    year: 2024,
    kind: 'Journal',
    badge: 'First author',
    citations: 14,
  },
  {
    id: 'pub-wjp-cannabis-2025',
    title:
      'Global prevalence of cannabis and amphetamine/methamphetamine use among adolescents in 47 countries: a population-based study from WHO database',
    authors:
      'Y Son, S Hong, Y Yim, S Kim, **H Lee**, K Lee, HJ Kim, H Jo, J Park, J Oh, et al.',
    venue: 'World Journal of Pediatrics',
    year: 2025,
    kind: 'Journal',
    citations: 11,
  },
  {
    id: 'pub-wjp-contraception-2024',
    title:
      'National trends in sexual intercourse and usage of contraception among Korean adolescents',
    authors:
      'JH Lee, M Lee, **H Lee**, J Park, S Kim, A Koyanagi, L Smith, MS Kim, et al.',
    venue: 'World Journal of Pediatrics',
    year: 2024,
    kind: 'Journal',
    citations: 10,
  },
  {
    id: 'pub-ajp-family-2024',
    title:
      'Longitudinal trends in depression, suicidal ideation, and suicide attempts by family structure in South Korean adolescents, 2009–2022',
    authors:
      'S Park, Y Yim, M Lee, **H Lee**, J Park, JH Lee, S Woo, T Kim, J Kang, et al.',
    venue: 'Asian Journal of Psychiatry',
    year: 2024,
    kind: 'Journal',
    citations: 10,
  },
  {
    id: 'pub-ajp-sleep-2024',
    title:
      'National trends in sleep sufficiency and sleep time among adolescents, including the late-COVID-19 pandemic, 2009–2022',
    authors:
      'JH Lee, M Lee, **H Lee**, J Park, S Woo, S Kim, A Koyanagi, L Smith, et al.',
    venue: 'Asian Journal of Psychiatry',
    year: 2024,
    kind: 'Journal',
    citations: 9,
  },
  {
    id: 'pub-jmv-longcovid-2024',
    title:
      'Risks of cutaneous immune-related adverse events in long COVID: multinational cohort studies in South Korea, Japan, and the UK',
    authors:
      'H Kim, S Kyung, J Park, **H Lee**, M Lee, L Smith, M Rahmati, JY Shin, et al.',
    venue: 'Journal of Medical Virology',
    year: 2024,
    kind: 'Journal',
    citations: 7,
  },
  {
    id: 'pub-acta-smoking-2025',
    title:
      'Temporal changes in smoking prevalence among adolescents across 23 countries',
    authors:
      'S Hong, Y Son, M Lee, J Park, **H Lee**, H Lee, H Lee, H Kim, E Dragioti, et al.',
    venue: 'Acta Paediatrica',
    year: 2025,
    kind: 'Journal',
    citations: 6,
  },
  {
    id: 'pub-scirep-liposuction-2024',
    title:
      'Predictive model for abdominal liposuction volume in patients with obesity using machine learning in a longitudinal multi-center study in Korea',
    authors:
      'H Sang, J Park, S Kim, M Lee, **H Lee**, SH Lee, DK Yon, SY Rhee',
    venue: 'Scientific Reports',
    year: 2024,
    kind: 'Journal',
    citations: 5,
  },
  {
    id: 'pub-heliyon-thyroid-2024',
    title:
      'National trends in thyroid disease and COVID-19 pandemic-related factors, 1998–2021: A nationwide representative study in South Korea',
    authors:
      'K Lee, J Park, M Lee, **H Lee**, Y Son, H Kim, J Kang, Y Choi, SY Rhee, et al.',
    venue: 'Heliyon',
    year: 2024,
    kind: 'Journal',
    citations: 2,
  },
];

// -----------------------------------------------------------------------------
// PROJECTS — drawn from CV Research & Professional Experience.
// -----------------------------------------------------------------------------
export const projects: Project[] = [
  {
    // No gallery on purpose: no public screenshots yet. Cards and the detail
    // page fall back to a text-only layout.
    id: 'proj-regutrial',
    shortTitle: 'ReguTrial AI',
    drawing: 'capsule',
    stain: 'amber',
    keywords: ['Multi-agent', 'LLMs', 'FDA and MFDS guidance', 'Cited evidence'],
    title: 'ReguTrial AI: Multi-Agent Review of Clinical-Trial Protocols',
    period: '2026 – Present',
    status: 'Ongoing',
    featured: true,
    collaboration: 'Kyung Hee University, Industry-Academic Cooperation Foundation',
    description:
      'A multi-agent system that assesses clinical-trial protocols against FDA and MFDS regulatory guidance and ties each assessment to cited evidence.',
    stack: ['Multi-agent', 'LLMs'],
    caseStudy: [
      {
        heading: 'My contribution',
        body: 'I designed the model architecture, the dataset, and the front and back ends. This is a team project.',
      },
      {
        heading: 'Recognition',
        body: 'Finalist, 4th JUMP AI Drug Discovery Competition, 2026 (regulatory response and intelligent clinical-trial design track).',
      },
    ],
  },
  {
    id: 'proj-defines',
    shortTitle: 'DEFINES',
    summary:
      'A LangGraph-based multi-agent workflow to constrain a VLM toward verifiable reasoning. The research powers a live AI problem-bank platform for Korean mathematics teachers.',
    drawing: 'saddle',
    stain: 'green',
    keywords: ['Multi-agent VLM', 'LangGraph', 'Knowledge graph', 'OCR'],
    figure: {
      src: '/projects/defines-home.png',
      width: 1600,
      height: 1000,
      alt: 'DEFINES Math landing page, an AI partner for Korean mathematics teachers',
      caption: 'The live platform at defines-lab.com, in Korean.',
      kind: 'screen',
    },
    mediaKind: 'product',
    title: 'DEFINES — Hallucination Suppression in Multimodal Math Reasoning',
    subtitle: 'Multi-agent VLM · LangGraph · Knowledge-graph retrieval',
    period: '2025 – Present',
    status: 'Ongoing',
    featured: true,
    collaboration: 'DEFINES LAB — Independent Research (continuation of the Toronto work)',
    description:
      'An ongoing independent extension of the Toronto hallucination research into the multimodal mathematics domain. A LangGraph-based multi-agent workflow pairs domain-specialized problem generation with knowledge-graph-based structured retrieval to constrain a VLM toward verifiable reasoning, with a self-built PyTorch OCR pipeline feeding the system. The research powers DEFINES, a live AI problem-bank platform for Korean mathematics teachers — scanned test papers are OCR-digitized into clean LaTeX, then AI agents generate variations and step-by-step solutions.',
    links: [{ label: 'Live — defines-lab.com (Korean)', href: 'https://defines-lab.com/' }],
    metrics: [
      { label: 'Orchestration', value: 'Multi-agent' },
      { label: 'Retrieval',     value: 'KG-structured' },
      { label: 'Status',        value: 'Ongoing' },
    ],
    stack: ['Python', 'PyTorch', 'LangGraph', 'VLM', 'Knowledge Graphs', 'OCR'],
    caseStudy: [
      {
        heading: 'Research problem',
        body: 'Vision-language models are strong at reading math but prone to plausible-looking wrong reasoning. DEFINES asks whether structured retrieval and multi-agent decomposition can push a VLM toward verifiable, step-checkable solutions in the multimodal mathematics domain.',
      },
      {
        heading: 'My contribution',
        body: 'I designed the LangGraph multi-agent workflow, the knowledge-graph retrieval schema the agents query, and the self-built PyTorch OCR pipeline that turns scanned test papers into clean LaTeX for the system to reason over. The agents extract formulas from scanned exams and check them against a curriculum knowledge graph. I prepared formula-level ground truth to evaluate this step.',
      },
      {
        heading: 'Method',
        body: 'A LangGraph workflow pairs domain-specialized problem generation with knowledge-graph-structured retrieval to constrain the VLM, with a human-in-the-loop step for curriculum alignment and item QC.',
      },
      {
        heading: 'Result & status',
        body: 'The research powers DEFINES, a live problem-bank platform for Korean mathematics teachers: scanned papers are OCR-digitized to LaTeX, then agents generate variations and step-by-step solutions. Ongoing independent research — an extension of the Toronto hallucination work.',
      },
    ],
    gallery: [
      {
        src: '/projects/defines-home.png',
        alt: 'DEFINES Math landing page — an AI partner for Korean mathematics teachers',
        caption:
          'The live platform at defines-lab.com: “an AI partner for math teachers.” A scanned test paper becomes a searchable problem DB — the Input Scan → AI Processing → Output flow shown here is the production face of the research pipeline.',
      },
      {
        src: '/projects/defines-extract.png',
        alt: 'DEFINES problem-extraction workspace: upload, detection/OCR, save to personal DB',
        caption:
          'The problem-extraction workspace, powered by the self-built PyTorch OCR pipeline: teachers upload a test-paper image or PDF, problem regions are auto-detected, each problem is OCR-converted to clean LaTeX, and the results are saved to a personal problem DB.',
      },
      {
        src: '/projects/defines-problems.png',
        alt: 'DEFINES problem-bank explorer with source tree of national mock exams and school exams',
        caption:
          'The problem-bank explorer: problems are organized by source (KICE mock exams and CSAT, school exams by region) and by curriculum unit — the structured organization that the knowledge-graph retrieval layer is built on.',
      },
    ],
  },
  {
    id: 'proj-llm',
    summary:
      'PEFT and soft prompting with only 0.78 to 0.94% of full fine-tuning’s trainable parameters. The approach improved on lightweight baselines but remained below full fine-tuning.',
    drawing: 'brain',
    stain: 'cobalt',
    keywords: ['PEFT', 'Soft prompting', 'KG-RAG', 'Physics ontology'],
    figure: {
      src: '/projects/llm-performance.png',
      width: 2320,
      height: 1718,
      alt: 'Bar chart of model accuracy on ScienceQA and SciQ: the soft-prompt model reaches 43.16 and 42.3 percent, full fine-tuning 91.1 and 91.5 percent',
      caption: 'Model accuracy on ScienceQA and SciQ.',
      kind: 'chart',
    },
    mediaKind: 'research',
    mediaLabel: 'BENCHMARK / FIGURE 01',
    title: 'Mitigating LLM Hallucinations in Scientific Q&A',
    subtitle: 'PEFT · Soft Prompting · KG-RAG',
    period: '2023 – 2024',
    status: 'Completed',
    featured: true,
    mediaFit: 'contain',
    collaboration: 'University of Toronto, in collaboration with the MIT ChatTutor team — MSIT/IITP Government Fellowship',
    description:
      'Studied hallucination in university-level physics Q&A, in collaboration with the MIT ChatTutor team. Core constraint: the solution had to be efficient enough for the service to self-host. Implemented PEFT + soft prompting using only 0.78–0.94% of full fine-tuning’s trainable parameters (200k vs. 20–25M); the approach improved on lightweight baselines but remained below full fine-tuning. Extended with a physics ontology mapped to a Chain-of-Knowledge KG-RAG baseline — embedding symbolic domain constraints directly into generation. Evaluated on ScienceQA and SciQ.',
    metrics: [
      { label: 'Param reduction', value: '0.78–0.94% of FT params' },
      { label: 'Datasets',        value: 'ScienceQA · SciQ' },
      { label: 'RAG baseline',    value: 'Chain-of-Knowledge' },
    ],
    stack: ['Python', 'PyTorch', 'LLMs', 'PEFT', 'KG-RAG', 'HuggingFace'],
    caseStudy: [
      {
        heading: 'Research problem',
        body: 'University-level physics Q&A, studied in collaboration with the MIT ChatTutor team, needs answers that are factually reliable, but a hallucinated fact can mislead a student. The added constraint: the fix had to be light enough for the service to self-host, so full fine-tuning of a large model was off the table.',
      },
      {
        heading: 'My contribution',
        body: 'I implemented the parameter-efficient tuning (PEFT + soft prompting) and built the physics-ontology KG-RAG layer that grounds generation in symbolic domain constraints (Chain-of-Knowledge).',
      },
      {
        heading: 'Method',
        body: 'Soft prompts and PEFT adapters instead of full fine-tuning, plus a knowledge-graph retrieval layer mapped from a physics ontology so the model retrieves structured constraints rather than free text.',
      },
      {
        heading: 'Evaluation & baselines',
        body: 'Evaluated on ScienceQA and SciQ against zero-shot, retrieval, and full fine-tuning baselines, reporting accuracy alongside the share of trainable parameters each approach uses.',
      },
      {
        heading: 'Result',
        body: 'The soft-prompt model trains only ~200k parameters — 0.78–0.94% of the trainable parameters of full fine-tuning (20–25M). It improves substantially over the lightweight baselines on ScienceQA and SciQ, while remaining well below the full fine-tuned model.',
      },
      {
        heading: 'Limitations & next step',
        body: 'Gains are shown on two science-QA benchmarks; the “parameter ratio” is a tunable-footprint measure, not a wall-clock or GPU-cost measurement. The DEFINES project extends this line into multimodal math reasoning.',
      },
    ],
    gallery: [
      {
        src: '/projects/llm-performance.png',
        alt: 'Model accuracy comparison on ScienceQA and SciQ benchmarks',
        caption:
          'Model accuracy on ScienceQA and SciQ. The soft-prompt model trains only 200k parameters — 0.78–0.94% of full fine-tuning’s trainable parameters — and improves over lightweight baselines, but remains well below the full fine-tuned model.',
      },
    ],
  },
  {
    id: 'proj-stent-marker',
    summary:
      'Refines vessel contours, locates bifurcations, and measures vessel diameters in millimeters. Murray’s law served as a physiological consistency check (R² > 0.8 on more than 1,190 screened bifurcations).',
    drawing: 'coronary',
    stain: 'crimson',
    keywords: ['Contour refinement', 'Centerlines', 'Bifurcations', 'Diameter in mm'],
    figure: {
      src: '/projects/qca-angiogram.webp',
      width: 1679,
      height: 1596,
      alt: 'Coronary angiogram with the refined vessel contour, centerline and labelled bifurcation points',
      caption:
        'Pipeline output on a routine 2D angiogram: refined vessel contour in cyan, centerline in yellow, and the detected bifurcation.',
      kind: 'image',
    },
    mediaKind: 'clinical',
    mediaLabel: 'QCA REVIEW',
    title: 'Quantitative Coronary Angiography Pipeline',
    subtitle: 'Contour refinement · Centerlines & bifurcations · Diameter measurement',
    period: '2025 – 2026',
    status: 'Completed',
    featured: true,
    description:
      "Built a geometric analysis pipeline for quantitative coronary angiography at Asan Medical Center. Starting from vessel segmentation masks, it refines contours to sub-pixel precision, extracts centerlines, locates bifurcations, and measures main-vessel and side-branch diameters in millimeters, with the pixel scale read by OCR from each case's report. It ran on 5,728 angiographic frames and more than 7,000 bifurcations. Measurements agreed with Murray's law (R² > 0.8) on more than 1,190 bifurcations screened to exclude visible disease and measurement errors. Contours for 92 cases were overlaid on commercial QCA software output and reviewed with clinical staff. A quantitative comparison with manual QCA remains to be done.",
    metrics: [
      { label: 'Physiological check', value: "Murray's Law R² > 0.8" },
      { label: 'Sample size', value: 'more than 1,190 bifurcations' },
      { label: 'Coverage',   value: 'RCA · LAD · LCX' },
    ],
    stack: ['Python', 'PyTorch', 'OpenCV', 'scikit-image', 'pytesseract'],
    caseStudy: [
      {
        heading: 'Clinical problem',
        body: 'Quantitative coronary angiography (QCA) measurements — vessel diameter, percent stenosis, lesion length — drive stenosis grading and stent sizing. Manual QCA is slow and reader-dependent, so an automated pipeline is only useful if its numbers are trustworthy enough to inform those decisions.',
      },
      {
        heading: 'My contribution',
        body: 'I built the measurement pipeline that starts from vessel segmentation masks: sub-pixel contour refinement, centerline extraction, bifurcation localization, and main-vessel and side-branch diameters in millimeters, with the pixel scale read by OCR. For the segmentation step I reproduced the group’s deep-learning baseline in PyTorch rather than designing a new model.',
      },
      {
        heading: 'Data & constraints',
        body: 'Routine, de-identified 2D angiographic sequences spanning the three major coronary arteries (RCA / LAD / LCX): 5,728 frames and more than 7,000 bifurcations. The pipeline had to run on standard-of-care acquisitions — varied projection angles, contrast, and image quality — not a curated research set.',
      },
      {
        heading: 'Method',
        body: 'Vessel segmentation mask → sub-pixel contour refinement → spline-fitted centerline extraction → bifurcation localization by iterative circle fitting → main-vessel and side-branch diameters, with the pixel-to-mm scale read by OCR from each case’s report.',
      },
      {
        heading: 'Evaluation & reference standard',
        body: 'Outputs were checked for physiological consistency against Murray’s Law — the governing equation of vascular branching — on more than 1,190 bifurcations screened to exclude visible disease and measurement errors (R² > 0.8). This is an independent plausibility check, not a reference-standard accuracy comparison. Contours for 92 cases were also overlaid on commercial QCA software output and reviewed with clinical staff; a quantitative comparison with manual QCA remains to be done.',
      },
      {
        heading: 'Result',
        body: 'An overlay, diameter graphs, and measurement tables for each frame, with Murray’s-Law R² > 0.8 on more than 1,190 bifurcations as a physiological consistency signal. The output is used inside the hospital for review by radiologic technologists; it is not a deployed clinical product.',
      },
      {
        heading: 'Limitations & next step',
        body: 'No accuracy comparison yet against manual QCA or IVUS, and results are from a single center. The next stage is a reference-standard study measuring agreement on diameter, percent stenosis, and lesion length against clinician QCA.',
      },
    ],
    gallery: [
      {
        src: '/projects/qca-angiogram.webp',
        label: 'Pipeline output',
        summary: 'Vessel contour, centerline, bifurcations, and diameter profile in one output.',
        alt: 'QCA pipeline output on a 2D coronary angiogram with vessel-contour overlay and diameter profile',
        caption:
          'Full pipeline output on a routine 2D angiogram: refined vessel contour (cyan), centerline (yellow), bifurcation detection with proximal/distal reference points (P1–P3, B1), and the resulting per-branch diameter profile with 1 / 2 / 3 mm reference measurements.',
      },
      {
        src: '/projects/qca-murrays-law.webp',
        label: 'Physiological check',
        summary: "Murray's Law on more than 1,190 bifurcations (R² > 0.8); not a reference-standard comparison.",
        alt: "Murray's Law consistency-check scatter plot of the QCA pipeline",
        caption:
          "Murray's Law consistency check of the QCA pipeline — predicted vs. measured branch diameters on more than 1,190 bifurcations (R² > 0.8). The governing equation of vascular branching, used as an independent physiological plausibility check on the measurements (not a reference-standard comparison).",
      },
    ],
  },
  {
    id: 'proj-outcomes',
    summary:
      'ML risk models for neurodegenerative, cardiovascular, and diabetic-retinopathy outcomes in T2D patients, derived and externally validated across two independent Korean cohorts.',
    drawing: 'eye',
    stain: 'eosin',
    keywords: ['XGBoost', 'SHAP', 'External validation', 'Two Korean cohorts'],
    outcomes: [
      { label: 'Neurodegenerative', drawing: 'brain' },
      { label: 'Cardiovascular', drawing: 'heart' },
      { label: 'Diabetic retinopathy', drawing: 'eye' },
    ],
    figure: {
      src: '/projects/cvd-roc.jpg',
      width: 645,
      height: 653,
      alt: 'Random-forest ROC curves across tenfold cross-validation, mean AUC 0.83',
      caption:
        'The cardiovascular-disease risk model (Scientific Reports, 2024): mean AUC 0.83 ± 0.02 across tenfold cross-validation, falling to 0.72 on the independent external cohort.',
      kind: 'chart',
    },
    mediaKind: 'research',
    mediaLabel: 'VALIDATION / FIGURE 01',
    title: 'Clinical Outcome Prediction at Population Scale',
    subtitle: 'Nationwide ML risk models · XAI · external validation',
    period: '2023 – 2025',
    status: 'Published',
    mediaFit: 'contain',
    description:
      'Derivation and external validation of ML risk models for neurodegenerative, cardiovascular, and diabetic-retinopathy outcomes in T2D patients, across two independent Korean cohorts. Standardized clinical ML pipeline (curation → features → benchmarking → calibration → external validation) with SHAP-based clinician-interpretable outputs.',
    metrics: [
      { label: 'Outcomes', value: 'Neuro · CVD · DR' },
      { label: 'Cohorts', value: '2 (external)' },
      { label: 'XAI', value: 'SHAP' },
    ],
    stack: ['Python', 'R', 'XGBoost', 'scikit-learn', 'SHAP', 'SAS'],
    gallery: [
      {
        src: '/projects/neuro-architecture.jpg',
        alt: 'Model architecture: EMR dataset through tenfold AdaBoost cross-validation with external NIA-cohort validation',
        caption:
          'The standardized pipeline, shown for the neurodegenerative-disease model (JMIR, 2024): an EMR dataset trains a tenfold cross-validated AdaBoost ensemble (mean AUROC 82%), then is confirmed on an entirely separate NIA cohort from two other hospitals (AUROC 83%). This derive-then-externally-validate structure is reused across all three outcomes.',
      },
      {
        src: '/projects/cvd-roc.jpg',
        alt: 'Random-forest ROC curves across tenfold cross-validation, mean AUC 0.83',
        caption:
          'Discrimination of the cardiovascular-disease risk model (Scientific Reports, 2024): random-forest ROC across tenfold cross-validation, mean AUC 0.83 ± 0.02, falling to 0.72 on the independent external cohort — one of the three outcomes modelled with this pipeline.',
      },
      {
        src: '/projects/cvd-importance.jpg',
        alt: 'Top-15 random-forest feature importances for cardiovascular-disease prediction',
        caption:
          'Top-15 feature importances from the same model — creatinine, HbA1c, and liver-enzyme ranges lead, and the fact that the range (fluctuation) of these labs outranks their baseline values is the kind of clinician-interpretable signal the XAI layer is built to surface.',
      },
    ],
  },
];

// -----------------------------------------------------------------------------
// QCA EVIDENCE STACK — the hero's layered view of the pipeline, ordered
// image → measurement → physiological check. Both source figures already exist
// in the QCA project gallery; no synthetic clinical evidence is created here.
// The first plate is deliberately NOT called "raw image": the archived angiogram
// already carries the segmentation overlay, so claiming a raw layer would
// outrun the artifact.
// -----------------------------------------------------------------------------
export const qcaEvidenceStack: EvidenceLayer[] = [
  {
    id: 'segment',
    label: 'SEGMENT',
    title: 'Vessel contour',
    meta: 'RCA · LAD · LCX',
    caption:
      'Vessel contour refined to sub-pixel precision (cyan) with the extracted centerline (yellow) and located bifurcation points, on a routine 2D angiogram.',
    alt: 'Coronary angiogram with refined vessel contour, centerline, and labelled bifurcation points',
    src: '/projects/qca-angiogram.webp',
  },
  {
    id: 'measure',
    label: 'MEASURE',
    title: 'Diameter profile',
    meta: 'mm along vessel path',
    caption:
      'Per-branch diameter profile along the main vessel path, with the pixel-to-mm scale read by OCR from each case’s report and 1 / 2 / 3 mm reference measurements.',
    alt: 'Per-branch diameter profile plotted in millimetres against distance along the main vessel path',
    src: '/projects/qca-angiogram.webp',
  },
  {
    id: 'check',
    label: 'CHECK',
    title: "Murray's Law",
    meta: 'R² > 0.8 · n > 1,190',
    caption:
      "Murray's Law consistency check — predicted vs. measured branch diameters, R² > 0.8 on more than 1,190 bifurcations. An independent physiological plausibility check, not a reference-standard comparison against manual QCA.",
    alt: "Murray's Law scatter plot of predicted against measured branch diameters with the regression and identity lines",
    src: '/projects/qca-murrays-law.webp',
  },
];

export const qcaEvidenceStackLabels = {
  heading: 'QCA EVIDENCE STACK',
  tablist: 'QCA pipeline layers',
  detailLink: 'Case study',
};

// -----------------------------------------------------------------------------
// EXPERIENCE TIMELINE
// -----------------------------------------------------------------------------
export const experience: ExperienceItem[] = [
  {
    role: 'Researcher',
    org: 'Kyung Hee University Industry-Academic Cooperation Foundation',
    location: 'Seoul, KR',
    period: '2026.10 – Present',
    bullets: [
      'ReguTrial AI — a multi-agent system that assesses clinical-trial protocols against FDA and MFDS regulatory guidance and ties each assessment to cited evidence.',
    ],
  },
  {
    role: 'Research Assistant',
    org: 'Asan Medical Center — Biomedical Engineering Research Center',
    location: 'Seoul, KR',
    period: '2025.03.01 – 2026.02.28',
    bullets: [
      'Built a geometric analysis pipeline for quantitative coronary angiography: from vessel segmentation masks to refined contours, centerlines, bifurcations, and vessel diameters in millimeters.',
      'Ran it on 5,728 angiographic frames and more than 7,000 bifurcations, and checked the measurements against Murray’s law (R² > 0.8 on more than 1,190 screened bifurcations).',
      'Reproduced the group’s deep-learning baseline for vessel segmentation and vessel classification in PyTorch.',
      'Contributed to semi-automated catheter and guidewire tracking on 2D angiographic sequences with MedSAM 2-assisted segmentation.',
    ],
  },
  {
    role: 'Independent Researcher',
    org: 'DEFINES LAB — Independent Research',
    location: 'Seoul, KR',
    period: '2025.02 – Present',
    bullets: [
      'Extending the Toronto hallucination work to multimodal math reasoning — a LangGraph multi-agent pipeline that extracts formulas from scanned exams and checks them against a curriculum knowledge graph.',
      'Built the PyTorch OCR pipeline that converts scanned test papers into LaTeX and structured inputs.',
      'The pipeline runs behind DEFINES Math, a problem-bank service for mathematics instructors in Korea.',
    ],
  },
  {
    role: 'Visiting Student, Department of Mechanical & Industrial Engineering',
    org: 'University of Toronto',
    location: 'Toronto, Canada',
    period: '2023.12 – 2024.07',
    bullets: [
      'Studied hallucination in university-level physics Q&A, in collaboration with the MIT ChatTutor team. Fully funded by an MSIT/IITP fellowship.',
      'Improved over lightweight baselines with <1% of full fine-tuning’s trainable parameters (~200k vs. 20–25M) via PEFT and soft prompting; full fine-tuning remained substantially stronger.',
      'Built a physics ontology for knowledge-graph-based retrieval, used to supply facts for generated answers.',
    ],
  },
  {
    role: 'Graduate Researcher (M.S.)',
    org: 'Kyung Hee University — Center for Digital Health',
    location: 'Seoul, KR',
    period: '2023.01 – 2025.02',
    bullets: [
      'Developed ML models predicting cardiovascular disease, neurodegenerative disease, and diabetic retinopathy in patients with type 2 diabetes, each validated on institutions or cohorts not used for development.',
      'Used SHAP-based feature attribution to report which variables each model relied on.',
      'Preprocessed and analyzed nationally representative survey data (KNHANES, KYRBS) for nationwide serial studies of health trends.',
    ],
  },
  {
    role: 'NLP Data Engineering Intern',
    org: 'MEDIAZEN',
    location: 'Seoul, KR',
    period: '2021.06 – 2021.12',
    bullets: ['Built and cleaned text and speech datasets in Python for a Korean chatbot system.'],
  },
];

// -----------------------------------------------------------------------------
// HONORS & AWARDS (rendered inside Experience section as a side card)
// -----------------------------------------------------------------------------
export const honors: { title: string; org: string; year: string }[] = [
  {
    title: 'Finalist, 4th JUMP AI Drug Discovery Competition',
    org: 'ReguTrial AI — regulatory response and intelligent clinical-trial design track',
    year: '2026',
  },
  {
    title: 'Ministry of Science and ICT (IITP) Fellowship',
    org: 'Fully funded Applied AI program at the University of Toronto',
    year: 'Dec 2023 – Jul 2024',
  },
  {
    title: 'Best Paper Award',
    org: '5th Engineering in Biomedical and Rehabilitation & Home Conference, Japan',
    year: 'Jun 2023',
  },
  {
    title: 'AI Convergence Innovation Project Grant',
    org: 'Kyung Hee University — Chronic Disease Prediction Platform',
    year: 'May – Dec 2023',
  },
  {
    title: 'Kyung Hee University Academic Scholarships',
    org: 'International conference (Spring 2023) · Paper publication (Fall 2023, Spring 2024, Fall 2024)',
    year: '2023 – 2024',
  },
];

// -----------------------------------------------------------------------------
// CONTACT
// -----------------------------------------------------------------------------
export const contacts: ContactLink[] = [
  { label: 'Email',          href: 'mailto:iceanon1@gmail.com',                                  icon: 'mail' },
  { label: 'GitHub',         href: 'https://github.com/hjl777',                                  icon: 'github' },
  { label: 'LinkedIn',       href: 'https://www.linkedin.com/in/lee-ho-jae-247b29266/',         icon: 'linkedin' },
  { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=o2RGCNQAAAAJ&hl=en', icon: 'scholar' },
  { label: 'ORCID',          href: 'https://orcid.org/0009-0002-1737-2540',                     icon: 'orcid' },
];

// -----------------------------------------------------------------------------
// NEWS / UPDATES — most-recent first.
// -----------------------------------------------------------------------------
export const news: NewsItem[] = [
  {
    date: '2026-01',
    text: 'Completed a geometric QCA pipeline for 2D coronary angiograms: contour refinement, bifurcation localization, and diameter measurement over RCA/LAD/LCX.',
  },
  {
    date: '2025-02',
    text: 'New paper out in Journal of Medical Internet Research: ML-based prediction of substance use in adolescents across three independent worldwide cohorts.',
    href: 'https://www.jmir.org/',
  },
  {
    date: '2025-01',
    text: 'Co-authored paper published in The Lancet Regional Health – Western Pacific on decade-long trends in cardiovascular-kidney-metabolic syndrome in South Korea.',
    href: 'https://doi.org/10.1016/j.lanwpc.2025.101474',
  },
  {
    date: '2024-10',
    text: 'Co-first-authored paper in JMIR on ML-based prediction of neurodegenerative disease in patients with Type 2 Diabetes (derivation + external validation in two Korean cohorts).',
    href: 'https://www.jmir.org/',
  },
  {
    date: '2024-07',
    text: 'Concluded MSIT (IITP) fellowship at the University of Toronto, in collaboration with the MIT ChatTutor team — worked on mitigating LLM hallucination in scientific Q&A via PEFT, soft prompting, and KG-based RAG.',
  },
  {
    date: '2024-04',
    text: 'Co-corresponding-author paper in Scientific Reports on national adolescent smoking prevalence in South Korea (2005–2022), covering the tobacco-tax hike and COVID-19 impact.',
    href: 'https://www.nature.com/srep/',
  },
];

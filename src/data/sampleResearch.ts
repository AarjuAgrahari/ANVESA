import type {
  ExplorationThread,
  FeaturedDiscovery,
  LabModule,
  ResearchDiscipline,
  ResearchProjectTemplate,
  SamplePaper,
} from "@/types/research";

export const SAMPLE_SEARCH_PROMPTS: string[] = [
  "Bulk-boundary correspondence in topological insulators",
  "Surface code threshold under biased noise",
  "Transmission spectroscopy of temperate exoplanets",
  "Optimal transport for climate downscaling",
];

export const RESEARCH_DISCIPLINES: ResearchDiscipline[] = [
  "Astrophysics",
  "Quantum Information",
  "Computational Biology",
  "Condensed Matter",
  "Applied Mathematics",
  "Climate Systems",
];

/**
 * Clearly marked sample records used to demonstrate ANVESA's layout,
 * filtering, and reading workspace before live academic APIs are connected.
 */
export const SAMPLE_TRENDING_PAPERS: SamplePaper[] = [
  {
    id: "sample-surface-codes",
    title: "Biased-Noise Thresholds in Rectangular Quantum Surface Codes",
    authors: ["M. Takahashi", "E. Lindqvist", "R. Deshmukh"],
    year: 2025,
    venue: "Sample Corpus · Quantum Architecture",
    discipline: "Quantum Information",
    abstractExcerpt:
      "Demonstrates how asymmetric stabilizer schedules preserve logical error suppression when dephasing dominates bit-flip noise across planar superconducting lattices.",
    keyEquation: "p_L ~ C · (p / p_th)^((d + 1) / 2)",
    tags: ["Surface Codes", "Fault Tolerance", "Noise Bias"],
    readingMinutes: 14,
    sampleReferenceCode: "SAMPLE-QI-01",
    isSampleData: true,
  },
  {
    id: "sample-exoplanet-spectra",
    title: "Retrieving Carbon-to-Oxygen Ratios from High-Resolution Transmission Spectra",
    authors: ["S. Al-Mansoor", "K. Lindholm"],
    year: 2025,
    venue: "Sample Corpus · Planetary Atmospheres",
    discipline: "Astrophysics",
    abstractExcerpt:
      "Evaluates Bayesian atmospheric retrieval degeneracies between cloud-top pressure and metallicity in near-infrared transit observations of sub-Neptunes.",
    keyEquation: "T(λ) = R_p² / R_*² + 2 R_p H · ln(τ_eq) / R_*²",
    tags: ["Exoplanets", "Spectroscopy", "Atmospheric Retrieval"],
    readingMinutes: 11,
    sampleReferenceCode: "SAMPLE-AS-02",
    isSampleData: true,
  },
  {
    id: "sample-morphogenesis",
    title: "Reaction-Diffusion Pattern Selection on Curving Tissue Manifolds",
    authors: ["A. Chatterjee", "H. Moreau", "J. Park"],
    year: 2024,
    venue: "Sample Corpus · Mathematical Biology",
    discipline: "Computational Biology",
    abstractExcerpt:
      "Models how Gaussian curvature modulates Turing wavelength selection during early epithelial folding without requiring extrinsic morphogen gradients.",
    keyEquation: "∂u/∂t = D_u Δ_g u + f(u, v)",
    tags: ["Morphogenesis", "Turing Patterns", "Differential Geometry"],
    readingMinutes: 16,
    sampleReferenceCode: "SAMPLE-CB-03",
    isSampleData: true,
  },
  {
    id: "sample-neural-operators",
    title: "Symplectic Structure Preservation in Multi-Scale PDE Surrogates",
    authors: ["L. Novak", "D. Okafor"],
    year: 2025,
    venue: "Sample Corpus · Scientific Computing",
    discipline: "Applied Mathematics",
    abstractExcerpt:
      "Constructs divergence-free spectral layers that respect Hamiltonian invariants across long-horizon fluid and plasma integration rollouts.",
    keyEquation: "dH/dt = {H, H} = 0",
    tags: ["Hamiltonian Mechanics", "Spectral Methods", "Conservation Laws"],
    readingMinutes: 13,
    sampleReferenceCode: "SAMPLE-AM-04",
    isSampleData: true,
  },
  {
    id: "sample-climate-transport",
    title: "Wasserstein Barycenters for Sub-Grid Precipitation Downscaling",
    authors: ["C. Morales", "T. Bergström"],
    year: 2024,
    venue: "Sample Corpus · Earth System Modeling",
    discipline: "Climate Systems",
    abstractExcerpt:
      "Applies regularized optimal transport maps to reconcile coarse Earth system model ensembles with high-resolution topographic radar climatology.",
    keyEquation: "W_2²(μ, ν) = inf_γ ∫ ||x - y||² dγ(x, y)",
    tags: ["Optimal Transport", "Hydrology", "Downscaling"],
    readingMinutes: 12,
    sampleReferenceCode: "SAMPLE-CS-05",
    isSampleData: true,
  },
  {
    id: "sample-topological-insulators",
    title: "Berry Curvature Dipoles and Nonlinear Hall Responses in Layered Crystals",
    authors: ["Y. Watanabe", "P. Kowalski"],
    year: 2025,
    venue: "Sample Corpus · Condensed Matter Theory",
    discipline: "Condensed Matter",
    abstractExcerpt:
      "Links inversion-symmetry breaking in van der Waals bilayers to measurable second-harmonic transverse voltages under zero external magnetic field.",
    keyEquation: "D_ab = ∫_BZ f_0 (∂_a Ω_b) d²k / (2π)²",
    tags: ["Berry Curvature", "Topological Matter", "2D Materials"],
    readingMinutes: 15,
    sampleReferenceCode: "SAMPLE-CM-06",
    isSampleData: true,
  },
];

export const SAMPLE_CONTINUATION_THREADS: ExplorationThread[] = [
  {
    id: "thread-berry-phase",
    title: "Geometry of Quantum States",
    question: "How does parallel transport in momentum space yield quantized conductivity?",
    discipline: "Condensed Matter",
    conceptCount: 4,
    lastStepLabel: "Sample Path · Concept 2 of 4",
    href: "/explore?topic=geometry-of-quantum-states",
    accent: "turquoise",
    isSampleData: true,
  },
  {
    id: "thread-transit-inversion",
    title: "Reading Distant Atmospheres",
    question: "What spectral signatures survive hazes in temperate sub-Neptune atmospheres?",
    discipline: "Astrophysics",
    conceptCount: 5,
    lastStepLabel: "Sample Path · Concept 1 of 5",
    href: "/explore?topic=reading-distant-atmospheres",
    accent: "lavender",
    isSampleData: true,
  },
  {
    id: "thread-variational-conservation",
    title: "Invariants & Differential Equations",
    question: "Why do structure-preserving integrators remain stable over millions of steps?",
    discipline: "Applied Mathematics",
    conceptCount: 3,
    lastStepLabel: "Sample Path · Concept 3 of 3",
    href: "/explore?topic=invariants-and-differential-equations",
    accent: "highlight",
    isSampleData: true,
  },
];

export const FEATURED_DISCOVERY: FeaturedDiscovery = {
  id: "featured-bulk-boundary",
  eyebrow: "Featured Scientific Discovery · Sample Highlight",
  title: "Topological Edge States & Bulk-Boundary Correspondence",
  subtitle:
    "When a global invariant in the interior of a crystal guarantees unbreakable conducting channels along its boundary.",
  summary:
    "Rather than arising from local chemical impurities, quantized Hall conductance reflects the Chern number of occupied Bloch bands across the Brillouin zone. Wherever two topologically distinct phases meet, the energy gap must close—producing chiral edge modes immune to backscattering.",
  discipline: "Condensed Matter",
  equationPreview: "C = (1 / 2π) ∫_BZ Ω(k) · d²k ∈ ℤ",
  equationCaption: "First Chern number integrating Berry curvature Ω(k) over the 2D Brillouin zone",
  keyInsights: [
    "Topological invariants remain constant under smooth deformations that keep the bulk energy gap open.",
    "Chiral edge modes propagate unidirectionally, suppressing elastic backscattering off non-magnetic defects.",
    "Provides a bridge between algebraic topology, condensed matter physics, and photonic waveguides.",
  ],
  href: "/lab",
  isSampleData: true,
};

export const LAB_MODULES: LabModule[] = [
  {
    id: "lab-wave-interference",
    title: "Wave Superposition & Dispersion Sandbox",
    discipline: "Condensed Matter",
    description:
      "Interactive two-wave phase and group velocity explorer rendered directly on client-side SVG/Canvas without external APIs.",
    status: "implemented",
    interactiveNote: "Runs locally in browser with real-time frequency and phase controls.",
  },
  {
    id: "lab-katex-notebook",
    title: "Symbolic Equation & Derivation Canvas",
    discipline: "Applied Mathematics",
    description:
      "Structured mathematical block formatting with KaTeX rendering and step-by-step derivation annotations.",
    status: "planned",
    interactiveNote: "Planned integration with KaTeX and interactive variable sliders.",
  },
  {
    id: "lab-spectral-viewer",
    title: "Molecular & Atmospheric Spectrum Inspector",
    discipline: "Astrophysics",
    description:
      "Overlay transmission absorption bands and compare line strengths across reference species.",
    status: "planned",
    interactiveNote: "Planned dataset loader for open HITRAN / ExoMol line lists.",
  },
];

export const SAMPLE_PROJECTS: ResearchProjectTemplate[] = [
  {
    id: "proj-qec-review",
    title: "Fault-Tolerant Decoding Tradeoffs",
    focusQuestion: "Comparing surface code thresholds across superconducting and neutral-atom hardware.",
    discipline: "Quantum Information",
    paperCount: 4,
    statusLabel: "Sample Workspace",
    isSampleData: true,
  },
  {
    id: "proj-climate-extremes",
    title: "Orographic Precipitation Downscaling",
    focusQuestion: "Benchmarking statistical optimal transport against regional convective models.",
    discipline: "Climate Systems",
    paperCount: 3,
    statusLabel: "Sample Workspace",
    isSampleData: true,
  },
];

import { LatestAnalysis, RoutineStep, Article } from './home_types';

export const MOCK_ROUTINE_STEPS: RoutineStep[] = [
  {
    step_number: 1,
    title: 'Cleanser',
    category: 'Cleanser',
    product_name: 'CeraVe Hydrating Facial Cleanser',
    description: 'Remove excess oil and impurities gently.',
  },
  {
    step_number: 2,
    title: 'Toner',
    category: 'Toner',
    product_name: 'Klairs Supple Preparation Facial Toner',
    description: 'Prep skin to better absorb serums and moisturizers.',
  },
  {
    step_number: 3,
    title: 'Treatment / Serum',
    category: 'Treatment / Serum',
    product_name: 'The Ordinary Niacinamide 10% + Zinc 1%',
    description: 'Used to target troublesome skin problems',
  },
  {
    step_number: 4,
    title: 'Moisturizer',
    category: 'Moisturizer',
    product_name: 'Illiyoon Ceramide Ato Concentrate Cream',
    description: 'Hydrate and seal in moisture.',
  },
  {
    step_number: 5,
    title: 'Sunscreen',
    category: 'Sunscreen',
    product_name: 'Beauty of Joseon Relief Sun Rice + Probiotics',
    description: 'Protect against daily UV radiation.',
  },
];

export const MOCK_ARTICLES: Article[] = [
  {
    id: '8bbd02dc-b071-4ff7-9e38-fc3a1ad9d65e',
    title: 'Skin Care Routine: A Step-by-Step Guide',
    summary:
      'Dermatologist-backed guidance on keeping daily skincare simple and effective, focusing on the essential core steps: gentle cleansing, hydration, and daily sun protection.',
    source: 'Cleveland Clinic',
    url: 'https://health.clevelandclinic.org/what-products-do-i-actually-need-for-a-simple-everyday-skin-care-routine',
    image_url:
      'https://assets.clevelandclinic.org/transform/LargeFeatureImage/67132464-ecd2-402e-a5d5-debe0ce6766d/skincare-1007731640',
    category: 'Routine',
    published_at: '2026-05-15',
  },
  {
    id: '2996e9ff-a69b-44e9-94dd-639529c2ca3f',
    title: 'What Is My Skin Type and Why Does It Matter?',
    summary:
      'A clinical breakdown of different skin types—oily, dry, combination, sensitive, and normal—and how identifying your skin characteristics helps you select safe and compatible products.',
    source: 'Cleveland Clinic',
    url: 'https://health.clevelandclinic.org/understanding-skin-types',
    image_url:
      'https://assets.clevelandclinic.org/transform/LargeFeatureImage/2d585ba8-9e8c-4033-9c44-4c31e4f62779/skin-type-indentify-2045523388v',
    category: 'Skin Types',
    published_at: '2026-05-18',
  },
  {
    id: '6ea71df2-90e5-4dba-88fa-fce37f76cc',
    title: 'Sunscreen 101: Why Daily Broad-Spectrum SPF Matters',
    summary:
      'Why daily UV protection is essential regardless of the weather to prevent hyperpigmentation, collagen degradation, and barrier breakdown.',
    source: 'Skin Cancer Foundation',
    url: 'https://www.skincancer.org/skin-cancer-prevention/sun-protection/sunscreen/',
    image_url:
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
    category: 'Sun Protection',
    published_at: '2026-04-05',
  },
  {
    id: 'a44c464e-81f4-4008-b20c-7f97fe632',
    title: 'Skin Care Basics: How to Care for Your Skin Barrier',
    summary:
      'Dermatologists share foundational advice on maintaining a healthy, resilient epidermal moisture barrier without over-exfoliating.',
    source: 'American Academy of Dermatology',
    url: 'https://www.aad.org/public/everyday-care/skin-care-basics',
    image_url:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    category: 'Essentials',
    published_at: '2026-01-15',
  },
];

export const MOCK_LATEST_ANALYSIS: LatestAnalysis = {
  id: 'mock-scan-001',
  skin_type: 'Combination',
  conditions: ['Redness', "Acne", "Pores"],
  health_score: 89,
  created_at: '2026-05-01T08:00:00Z',
};

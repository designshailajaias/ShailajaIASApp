export type UniformIconCategory = 'subject' | 'paper' | 'module' | 'resource' | 'test' | 'ui';

export interface UniformIconItem {
    key: string;
    label: string;
    category: UniformIconCategory;
    tags: string[];
    svgContent: string;
}

export const UNIFORM_ICONS: UniformIconItem[] = [
  {
    "key": "polity",
    "label": "Indian Polity",
    "category": "subject",
    "tags": [
      "gs2",
      "constitution"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M3.5 11.5C7 9.4 17 9.4 20.5 11.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5.5 12.6v4.9M8 12.1v5.4M10.5 11.9v5.6M13 11.9v5.6M15.5 12.1v5.4M18 12.6v4.9M3 18h18M2.5 20.5h19\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M10 9.8a2 2 0 0 1 4 0M12 7.8V3.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 3.5h3.6l-1 1.2 1 1.2H12\" stroke=\"#D29713\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "governance",
    "label": "Governance",
    "category": "subject",
    "tags": [
      "gs2"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M3 9.5L12 3.5L21 9.5\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 20.5h18\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"8.2\" cy=\"12.2\" r=\"1.7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M5.199999999999999 19.1a3 3 0 0 1 6 0\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"15.8\" cy=\"12.2\" r=\"1.7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M12.8 19.1a3 3 0 0 1 6 0\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "economy",
    "label": "Economy",
    "category": "subject",
    "tags": [
      "gs3",
      "indian economy"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"3\" y=\"12\" width=\"3.4\" height=\"8.5\" rx=\"1\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><rect x=\"8\" y=\"8\" width=\"3.4\" height=\"12.5\" rx=\"1\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M13 12.4V4.5a1 1 0 0 1 1-1h1.4a1 1 0 0 1 1 1V11\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"16.5\" cy=\"16\" r=\"5\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M14.7 13.7h3.6M14.7 15.3h3.6M14.7 13.7h1.2a1.6 1.6 0 0 1 0 3.2h-1.2l2.6 2.4\" stroke=\"#163C68\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "agriculture",
    "label": "Agriculture",
    "category": "subject",
    "tags": [
      "gs3"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"8\" cy=\"16\" r=\"4\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"8\" cy=\"16\" r=\"1\" fill=\"#163C68\"></circle><circle cx=\"18\" cy=\"17.5\" r=\"2.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M4.5 12.5V6.5h4.5l2.4 5.6H18.5a1.5 1.5 0 0 1 1.5 1.5V15.2\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 16.5h3.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 12V8.5\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "ir",
    "label": "International Relations",
    "category": "subject",
    "tags": [
      "gs2",
      "global"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"12\" cy=\"6.6\" r=\"5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><ellipse cx=\"12\" cy=\"6.6\" rx=\"2.1\" ry=\"5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></ellipse><path d=\"M7 6.6h10\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><g transform=\"translate(4.2 10.6) scale(0.65)\" stroke=\"#D29713\" stroke-width=\"2.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m11 17 2 2a1 1 0 1 0 3-3\"></path><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"></path><path d=\"m21 3 1 11h-2\"></path><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"></path><path d=\"M3 4h8\"></path></g></svg>"
  },
  {
    "key": "geography",
    "label": "Geography",
    "category": "subject",
    "tags": [
      "gs1",
      "india",
      "map"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><polygon points=\"6.98,2.25 5.83,2.63 5.83,2.92 6.41,3.30 6.31,4.64 6.89,5.12 6.79,6.26 4.88,8.37 4.02,8.27 3.44,9.13 3.83,9.42 4.31,10.85 2.97,10.95 2.68,11.43 3.06,11.81 3.06,12.48 4.02,13.34 5.36,13.24 5.26,14.29 5.83,16.49 7.56,19.93 7.75,20.99 8.51,21.65 10.14,20.12 10.04,19.07 10.42,18.50 10.33,16.68 11.57,16.01 13.67,13.91 14.25,13.72 14.63,13.34 14.92,12.48 16.06,12.29 15.68,9.13 16.54,9.04 16.73,9.71 17.97,9.80 18.07,10.28 17.50,10.76 17.50,11.04 17.78,11.33 18.26,11.33 18.55,12.10 18.74,12.10 19.03,10.66 19.60,10.18 20.08,8.46 20.65,8.08 21.13,8.18 21.22,7.41 20.75,7.32 20.27,6.55 19.41,6.74 18.17,7.79 17.88,7.79 17.78,8.56 16.16,8.56 15.87,8.27 15.87,7.70 15.39,7.89 15.39,8.85 15.20,9.04 13.48,8.85 13.00,8.46 12.14,8.46 10.52,7.51 10.81,6.55 9.47,5.79 9.47,5.31 9.94,5.02 9.66,4.26 10.23,3.78 10.42,3.21 10.14,3.01 8.80,3.21 7.65,2.25\" stroke=\"#163C68\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon><path d=\"M9.3 15.2c-1.3-1.5-2.4-2.7-2.4-4a2.4 2.4 0 0 1 4.8 0c0 1.3-1.1 2.5-2.4 4Z\" stroke=\"#D29713\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"9.3\" cy=\"11.2\" r=\"0.7\" fill=\"#D29713\"></circle></svg>"
  },
  {
    "key": "environment",
    "label": "Environment & Ecology",
    "category": "subject",
    "tags": [
      "gs3",
      "ecology"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M6.5 14A3.2 3.2 0 0 1 5.6 7.8 4.2 4.2 0 0 1 12 4.2a4.2 4.2 0 0 1 6.4 3.6A3.2 3.2 0 0 1 17.5 14Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 14v7M12 16.5l-2.2-2.4M8 21h4.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M13.4 20.6C13.4 17.9 15.2 16.1 18.2 16.1 18.2 18.9 16.4 20.6 13.4 20.6ZM13.4 20.6l2.8-2.6\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "scitech",
    "label": "Science & Technology",
    "category": "subject",
    "tags": [
      "gs3",
      "science"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M8 3C8 7.5 16 7.5 16 12S8 16.5 8 21\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 3C16 7.5 8 7.5 8 12S16 16.5 16 21\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9.6 5.2h4.8M9 12h6M9.6 18.8h4.8\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "amac",
    "label": "Art, Culture & Ancient India",
    "category": "subject",
    "tags": [
      "gs1",
      "history",
      "art"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"12\" cy=\"12\" r=\"9\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><g stroke=\"#163C68\" stroke-width=\"0.7\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"13.80\" y1=\"12.00\" x2=\"20.60\" y2=\"12.00\"></line><line x1=\"13.74\" y1=\"12.47\" x2=\"20.31\" y2=\"14.23\"></line><line x1=\"13.56\" y1=\"12.90\" x2=\"19.45\" y2=\"16.30\"></line><line x1=\"13.27\" y1=\"13.27\" x2=\"18.08\" y2=\"18.08\"></line><line x1=\"12.90\" y1=\"13.56\" x2=\"16.30\" y2=\"19.45\"></line><line x1=\"12.47\" y1=\"13.74\" x2=\"14.23\" y2=\"20.31\"></line><line x1=\"12.00\" y1=\"13.80\" x2=\"12.00\" y2=\"20.60\"></line><line x1=\"11.53\" y1=\"13.74\" x2=\"9.77\" y2=\"20.31\"></line><line x1=\"11.10\" y1=\"13.56\" x2=\"7.70\" y2=\"19.45\"></line><line x1=\"10.73\" y1=\"13.27\" x2=\"5.92\" y2=\"18.08\"></line><line x1=\"10.44\" y1=\"12.90\" x2=\"4.55\" y2=\"16.30\"></line><line x1=\"10.26\" y1=\"12.47\" x2=\"3.69\" y2=\"14.23\"></line><line x1=\"10.20\" y1=\"12.00\" x2=\"3.40\" y2=\"12.00\"></line><line x1=\"10.26\" y1=\"11.53\" x2=\"3.69\" y2=\"9.77\"></line><line x1=\"10.44\" y1=\"11.10\" x2=\"4.55\" y2=\"7.70\"></line><line x1=\"10.73\" y1=\"10.73\" x2=\"5.92\" y2=\"5.92\"></line><line x1=\"11.10\" y1=\"10.44\" x2=\"7.70\" y2=\"4.55\"></line><line x1=\"11.53\" y1=\"10.26\" x2=\"9.77\" y2=\"3.69\"></line><line x1=\"12.00\" y1=\"10.20\" x2=\"12.00\" y2=\"3.40\"></line><line x1=\"12.47\" y1=\"10.26\" x2=\"14.23\" y2=\"3.69\"></line><line x1=\"12.90\" y1=\"10.44\" x2=\"16.30\" y2=\"4.55\"></line><line x1=\"13.27\" y1=\"10.73\" x2=\"18.08\" y2=\"5.92\"></line><line x1=\"13.56\" y1=\"11.10\" x2=\"19.45\" y2=\"7.70\"></line><line x1=\"13.74\" y1=\"11.53\" x2=\"20.31\" y2=\"9.77\"></line></g><circle cx=\"12\" cy=\"12\" r=\"1.6\" fill=\"#D29713\"></circle></svg>"
  },
  {
    "key": "modern",
    "label": "Modern History",
    "category": "subject",
    "tags": [
      "gs1",
      "history"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M6 4.5h12V7H6z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 7h16M5.5 7v13.5M18.5 7v13.5M3.5 20.5h17\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 20.5v-7a3 3 0 0 1 6 0v7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 19.6c-.9-.6-1.1-1.5-.4-2.6.7 1.1 1.3 1.7.4 2.6Z\" stroke=\"#D29713\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "post-independence",
    "label": "Post-Independence India",
    "category": "subject",
    "tags": [
      "gs1",
      "history"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M5 21V3\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 4h13v9H5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 7h13M5 10h13\" stroke=\"#163C68\" stroke-width=\"1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"11.5\" cy=\"8.5\" r=\"1\" stroke=\"#D29713\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M3 21h4\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "world-history",
    "label": "World History",
    "category": "subject",
    "tags": [
      "gs1",
      "history"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M6 4h12.5a2 2 0 0 1 0 4H18v10.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1 0-4H6Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5.5 16.5a2 2 0 0 1 2 2\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"11.5\" r=\"3.6\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M8.4 11.5h7.2M12 7.9c-1.6 2.2-1.6 5 0 7.2M12 7.9c1.6 2.2 1.6 5 0 7.2\" stroke=\"#D29713\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "society",
    "label": "Indian Society & Social Justice",
    "category": "subject",
    "tags": [
      "gs1",
      "gs2"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"4.9\" cy=\"9.6\" r=\"1.6\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M2.3000000000000003 16.4a2.6 2.6 0 0 1 5.2 0\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"19.1\" cy=\"9.6\" r=\"1.6\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M16.5 16.4a2.6 2.6 0 0 1 5.2 0\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"8.2\" r=\"2.2\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M8.4 19.6a3.6 3.6 0 0 1 7.2 0\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "security",
    "label": "Internal Security",
    "category": "subject",
    "tags": [
      "gs3"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M12 3 19.5 5.8V11.5C19.5 16.2 16.3 19.6 12 21 7.7 19.6 4.5 16.2 4.5 11.5V5.8Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 8.2l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3Z\" stroke=\"#D29713\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "disaster",
    "label": "Disaster Management",
    "category": "subject",
    "tags": [
      "gs3"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M10.50 10.00 L10.52 10.02 L10.54 10.05 L10.56 10.08 L10.57 10.11 L10.59 10.14 L10.60 10.17 L10.61 10.20 L10.62 10.24 L10.63 10.27 L10.63 10.31 L10.64 10.35 L10.64 10.39 L10.64 10.43 L10.63 10.47 L10.63 10.51 L10.62 10.55 L10.61 10.60 L10.59 10.64 L10.58 10.68 L10.56 10.72 L10.53 10.76 L10.51 10.80 L10.48 10.84 L10.45 10.88 L10.42 10.92 L10.39 10.96 L10.35 11.00 L10.31 11.03 L10.27 11.06 L10.22 11.09 L10.17 11.12 L10.13 11.15 L10.07 11.18 L10.02 11.20 L9.97 11.22 L9.91 11.24 L9.85 11.25 L9.79 11.26 L9.73 11.27 L9.66 11.28 L9.60 11.28 L9.53 11.28 L9.47 11.28 L9.40 11.27 L9.33 11.26 L9.27 11.25 L9.20 11.23 L9.13 11.21 L9.07 11.18 L9.00 11.15 L8.93 11.12 L8.87 11.09 L8.80 11.05 L8.74 11.01 L8.68 10.96 L8.62 10.91 L8.56 10.86 L8.51 10.80 L8.45 10.74 L8.40 10.67 L8.35 10.61 L8.31 10.54 L8.27 10.47 L8.23 10.39 L8.19 10.31 L8.16 10.23 L8.13 10.15 L8.10 10.07 L8.08 9.98 L8.06 9.89 L8.05 9.80 L8.04 9.71 L8.04 9.61 L8.04 9.52 L8.04 9.42 L8.05 9.33 L8.06 9.23 L8.08 9.14 L8.10 9.04 L8.13 8.95 L8.16 8.85 L8.20 8.76 L8.24 8.66 L8.29 8.57 L8.34 8.48 L8.40 8.39 L8.46 8.30 L8.53 8.22 L8.60 8.14 L8.67 8.06 L8.75 7.98 L8.84 7.91 L8.92 7.84 L9.01 7.78 L9.11 7.71 L9.21 7.66 L9.31 7.60 L9.42 7.55 L9.52 7.51 L9.64 7.47 L9.75 7.44 L9.87 7.41 L9.99 7.38 L10.11 7.36 L10.23 7.35 L10.35 7.34 L10.48 7.34 L10.60 7.35 L10.73 7.36 L10.85 7.37 L10.98 7.40 L11.11 7.42 L11.23 7.46 L11.36 7.50 L11.48 7.55 L11.60 7.60 L11.72 7.66 L11.84 7.72 L11.96 7.79 L12.07 7.87 L12.18 7.95 L12.29 8.04 L12.39 8.14 L12.49 8.24 L12.58 8.34 L12.67 8.45 L12.76 8.56 L12.84 8.68 L12.92 8.81 L12.99 8.93 L13.05 9.07 L13.11 9.20 L13.17 9.34 L13.21 9.48 L13.25 9.63 L13.29 9.77 L13.32 9.92 L13.34 10.08 L13.35 10.23 L13.36 10.39 L13.36 10.54 L13.35 10.70 L13.33 10.86 L13.31 11.01 L13.28 11.17 L13.24 11.33 L13.20 11.48 L13.14 11.64 L13.08 11.79 L13.02 11.94 L12.94 12.09 L12.86 12.23 L12.77 12.37 L12.67 12.51 L12.57 12.64 L12.46 12.77 L12.34 12.90 L12.22 13.02 L12.09 13.14 L11.96 13.25 L11.82 13.35 L11.67 13.45 L11.52 13.54 L11.36 13.62 L11.20 13.70 L11.04 13.77 L10.87 13.84 L10.70 13.89 L10.52 13.94 L10.34 13.98 L10.16 14.01 L9.98 14.04 L9.79 14.05 L9.60 14.06 L9.42 14.06 L9.23 14.05 L9.04 14.03 L8.85 14.00 L8.66 13.96 L8.48 13.92 L8.29 13.86 L8.11 13.80 L7.92 13.72 L7.75 13.64 L7.57 13.55 L7.40 13.45 L7.23 13.35 L7.07 13.23 L6.91 13.11 L6.75 12.98 L6.60 12.84 L6.46 12.70 L6.33 12.54 L6.20 12.38 L6.07 12.22 L5.96 12.05 L5.85 11.87 L5.75 11.68 L5.66 11.49 L5.57 11.30 L5.50 11.10 L5.43 10.90 L5.38 10.69 L5.33 10.48 L5.29 10.27 L5.26 10.05 L5.25 9.84 L5.24 9.62 L5.24 9.40 L5.25 9.18 L5.27 8.96 L5.31 8.74 L5.35 8.52 L5.40 8.30 L5.47 8.08 L5.54 7.87 L5.62 7.66 L5.72 7.45 L5.82 7.25 L5.94 7.05 L6.06 6.85 L6.19 6.66 L6.33 6.48 L6.48 6.30 L6.64 6.13 L6.81 5.96 L6.99 5.80 L7.17 5.65 L7.36 5.51 L7.56 5.37 L7.76 5.25 L7.98 5.13 L8.19 5.03 L8.42 4.93 L8.64 4.84 L8.88 4.77 L9.11 4.70 L9.35 4.64 L9.60 4.60 L9.84 4.57 L10.09 4.55 L10.34 4.53 L10.60 4.54 L10.85 4.55 L11.10 4.57 L11.35 4.61 L11.60 4.66 L11.85 4.72 L12.10 4.79 L12.34 4.87 L12.58 4.96 L12.82 5.07 L13.06 5.19 L13.28 5.31 L13.51 5.45 L13.72 5.60 L13.94 5.76 L14.14 5.93 L14.34 6.11 L14.53 6.30 L14.71 6.50 L14.88 6.70 L15.04 6.92 L15.20 7.14 L15.34 7.38 L15.47 7.61 L15.59 7.86 L15.71 8.11 L15.81 8.37 L15.89 8.63 L15.97 8.90 L16.04 9.17 L16.09 9.44 L16.13 9.72 L16.15 10.00 L16.17 10.28 L16.17 10.57 L16.16 10.85 L16.13 11.13 L16.10 11.42 L16.04 11.70 L15.98 11.98 L15.90 12.26 L15.81 12.53 L15.71 12.81 L15.59 13.07 L15.46 13.34 L15.32 13.59 L15.17 13.85 L15.00 14.09 L14.83 14.33 L14.64 14.56 L14.44 14.78 L14.23 15.00 L14.01 15.20 L13.78 15.39 L13.54 15.58 L13.29 15.75 L13.04 15.92 L12.77 16.07 L12.50 16.21 L12.22 16.33 L11.93 16.45 L11.64 16.55 L11.34 16.64 L11.04 16.71 L10.74 16.77 L10.43 16.82 L10.12 16.85 L9.80 16.87 L9.49 16.88 L9.17 16.87 L8.86 16.84 L8.54 16.80 L8.23 16.75 L7.91 16.68 L7.60 16.60 L7.30 16.50 L6.99 16.39 L6.70 16.26 L6.40 16.12 L6.12 15.97 L5.84 15.80 L5.56 15.62 L5.30 15.43 L5.04 15.22 L4.79 15.01 L4.55 14.78 L4.32 14.53\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.5 14.5 21.5 21H13.5Z\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.5 16.8v1.7\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"17.5\" cy=\"19.6\" r=\"0.5\" fill=\"#D29713\"></circle></svg>"
  },
  {
    "key": "ethics",
    "label": "Ethics & Integrity",
    "category": "subject",
    "tags": [
      "gs4"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"12\" cy=\"13\" r=\"8\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M10.8 3h2.4\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 7.5 13.6 13H10.4Z\" stroke=\"#D29713\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 18.5 13.6 13H10.4Z\" stroke=\"#163C68\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "ethics-case-studies",
    "label": "Ethics Case Studies",
    "category": "subject",
    "tags": [
      "gs4"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M12 21V3\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 5h6.5l2 2-2 2H12\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 11H5.5l-2 2 2 2H12\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8.5 21h7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "schemes",
    "label": "Government Schemes",
    "category": "subject",
    "tags": [
      "prelims",
      "ca"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M2.5 8.8 6.5 6l4 2.8Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 10.3v4.7M6.5 10.3v4.7M9 10.3v4.7M2.3 16.8h8.4\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 12.5h5M15 10.3l2.2 2.2-2.2 2.2\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"20\" cy=\"9.5\" r=\"1.7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M17.3 17.5a2.7 2.7 0 0 1 5.4 0\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "places",
    "label": "Places in News",
    "category": "subject",
    "tags": [
      "prelims",
      "ca"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 01-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0112 0\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4.474 15h-.197a1 1 0 00-.969.753l-1.097 4.35a1.5 1.5 0 001.444 1.898L20.344 22a1.5 1.5 0 001.446-1.897l-1.098-4.35a1 1 0 00-.969-.753h-.197\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"8\" r=\"2\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle></svg>"
  },
  {
    "key": "essay",
    "label": "Essay",
    "category": "subject",
    "tags": [
      "mains",
      "essay"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 7.5h6M8 10.5h7M8 13.5h4\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19.5 11.5 21 13l-5.5 5.5-2.5.8.8-2.5Z\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.6 13.4l1.5 1.5\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "csat",
    "label": "CSAT",
    "category": "subject",
    "tags": [
      "prelims",
      "aptitude"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M7 3.5v6M4 6.5h6M14 6.5h6M4.8 14.8l4.4 4.4M9.2 14.8l-4.4 4.4\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 15.5h6M14 18.5h6\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "all-subjects",
    "label": "All Subjects",
    "category": "subject",
    "tags": [
      "general",
      "all"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.8\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.8\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1.8\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1.8\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect></svg>"
  },
  {
    "key": "gs1",
    "label": "GS Paper 1",
    "category": "paper",
    "tags": [
      "gs1"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><g transform=\"translate(12 10.6) scale(0.86) translate(-12 -12)\"><polygon points=\"12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon><path d=\"M7.5 13.3c0 2.3 2 3.6 4.5 3.6s4.5-1.3 4.5-3.6Z\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 11.3c-1.4-1-1.7-2.5-.6-4.2.9 1.7 2.2 2.7.6 4.2Z\" stroke=\"#D29713\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g><circle cx=\"12\" cy=\"19.4\" r=\"3.9\" fill=\"#163C68\" stroke=\"#FFFFFF\" stroke-width=\"1.1\"></circle><g transform=\"translate(12 19.4) scale(0.95)\"><path d=\"M-0.7 -1.4 L0.4 -2.1 V2.1\" stroke=\"#FFFFFF\" stroke-width=\"1.15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g></svg>"
  },
  {
    "key": "gs2",
    "label": "GS Paper 2",
    "category": "paper",
    "tags": [
      "gs2"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><g transform=\"translate(12 10.6) scale(0.86) translate(-12 -12)\"><polygon points=\"12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon><path d=\"M12 9c-1.5-1-3.5-1.3-5-1v8c1.5-.3 3.5 0 5 1 1.5-1 3.5-1.3 5-1V8c-1.5-.3-3.5 0-5 1Zm0 0v8\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g><circle cx=\"12\" cy=\"19.4\" r=\"3.9\" fill=\"#163C68\" stroke=\"#FFFFFF\" stroke-width=\"1.1\"></circle><g transform=\"translate(12 19.4) scale(0.95)\"><path d=\"M-1.3 -1.1 Q-1.2 -2.1 0 -2.1 Q1.3 -2.1 1.3 -0.9 Q1.3 0 0.2 0.8 L-1.4 2.1 H1.4\" stroke=\"#FFFFFF\" stroke-width=\"1.15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g></svg>"
  },
  {
    "key": "gs3",
    "label": "GS Paper 3",
    "category": "paper",
    "tags": [
      "gs3"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><g transform=\"translate(12 10.6) scale(0.86) translate(-12 -12)\"><polygon points=\"12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon><g transform=\"translate(6.6 6.6) scale(0.45)\" stroke=\"#D29713\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <path d=\"M11 10.27 7 3.34\"></path>\n  <path d=\"m11 13.73-4 6.93\"></path>\n  <path d=\"M12 22v-2\"></path>\n  <path d=\"M12 2v2\"></path>\n  <path d=\"M14 12h8\"></path>\n  <path d=\"m17 20.66-1-1.73\"></path>\n  <path d=\"m17 3.34-1 1.73\"></path>\n  <path d=\"M2 12h2\"></path>\n  <path d=\"m20.66 17-1.73-1\"></path>\n  <path d=\"m20.66 7-1.73 1\"></path>\n  <path d=\"m3.34 17 1.73-1\"></path>\n  <path d=\"m3.34 7 1.73 1\"></path>\n  <circle cx=\"12\" cy=\"12\" r=\"2\"></circle>\n  <circle cx=\"12\" cy=\"12\" r=\"8\"></circle>\n</g></g><circle cx=\"12\" cy=\"19.4\" r=\"3.9\" fill=\"#163C68\" stroke=\"#FFFFFF\" stroke-width=\"1.1\"></circle><g transform=\"translate(12 19.4) scale(0.95)\"><path d=\"M-1.3 -1.6 Q-0.8 -2.1 0 -2.1 Q1.3 -2.1 1.3 -1.0 Q1.3 0 -0.1 0 Q1.4 0 1.4 1.05 Q1.4 2.1 0 2.1 Q-0.9 2.1 -1.4 1.5\" stroke=\"#FFFFFF\" stroke-width=\"1.15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g></svg>"
  },
  {
    "key": "gs4",
    "label": "GS Paper 4",
    "category": "paper",
    "tags": [
      "gs4"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><g transform=\"translate(12 10.6) scale(0.86) translate(-12 -12)\"><polygon points=\"12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon><path d=\"M12 16.5c-1.8-1.5-2.2-4 0-6.6 2.2 2.6 1.8 5.1 0 6.6Z\" stroke=\"#D29713\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 16.5c-2.6.3-4.6-.9-5.2-3.4 2.4-.4 4.3.7 5.2 3.4ZM12 16.5c2.6.3 4.6-.9 5.2-3.4-2.4-.4-4.3.7-5.2 3.4Z\" stroke=\"#D29713\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g><circle cx=\"12\" cy=\"19.4\" r=\"3.9\" fill=\"#163C68\" stroke=\"#FFFFFF\" stroke-width=\"1.1\"></circle><g transform=\"translate(12 19.4) scale(0.95)\"><path d=\"M0.7 2.1 V-2.1 L-1.5 0.9 H1.6\" stroke=\"#FFFFFF\" stroke-width=\"1.15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g></svg>"
  },
  {
    "key": "res-books",
    "label": "Standard Text Books",
    "category": "resource",
    "tags": [
      "books",
      "resources"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M12 6.5c-2.3-1.5-5.4-2-8-1.5v13c2.6-.5 5.7 0 8 1.5 2.3-1.5 5.4-2 8-1.5V5c-2.6-.5-5.7 0-8 1.5Zm0 0v13\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15.3 5.4v5l1.3-1 1.3 1V5.1\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "res-notes",
    "label": "Revision & Value Notes",
    "category": "resource",
    "tags": [
      "notes",
      "resources"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M8.5 2.5v3M12 2.5v3M15.5 2.5v3M8.5 10h7M8.5 13.5h7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8.5 17h4\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "res-pyqs",
    "label": "Solved PYQs",
    "category": "resource",
    "tags": [
      "pyq",
      "resources"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 3v5h5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6.73779296875 17.4V13.616796874999999H8.21298828125Q8.64462890625 13.616796874999999 8.94677734375 13.78056640625Q9.24892578125 13.944335937499998 9.4076171875 14.232519531249999Q9.56630859375 14.520703124999999 9.56630859375 14.893945312499998Q9.56630859375 15.269726562499999 9.405078125 15.555371093749999Q9.24384765625 15.841015624999999 8.93662109375 16.00224609375Q8.62939453125 16.163476562499998 8.19521484375 16.163476562499998H7.51220703125V17.4ZM7.51220703125 15.5388671875H8.07080078125Q8.42626953125 15.5388671875 8.59638671875 15.358593749999999Q8.76650390625 15.178320312499999 8.76650390625 14.893945312499998Q8.76650390625 14.607031249999999 8.59638671875 14.431835937499999Q8.42626953125 14.256640625 8.06826171875 14.256640625H7.51220703125ZM11.290332031250001 17.4V15.978124999999999L9.88876953125 13.616796874999999H10.795214843750001L11.43505859375 14.794921874999998Q11.506152343750001 14.924414062499999 11.565820312500001 15.05009765625Q11.62548828125 15.175781249999998 11.68134765625 15.323046875Q11.734667968750001 15.173242187499998 11.791796875000001 15.047558593749997Q11.848925781250001 14.921874999999998 11.91748046875 14.794921874999998L12.537011718750001 13.616796874999999H13.44091796875L12.06220703125 15.978124999999999V17.4ZM15.568652343750001 17.45078125Q15.068457031250002 17.45078125 14.668554687500002 17.222265625Q14.268652343750002 16.99375 14.036328125 16.5595703125Q13.804003906250001 16.125390624999998 13.804003906250001 15.510937499999999Q13.804003906250001 14.893945312499998 14.036328125 14.458496093749998Q14.268652343750002 14.023046874999999 14.668554687500002 13.794531249999999Q15.068457031250002 13.566015624999999 15.568652343750001 13.566015624999999Q16.071386718750002 13.566015624999999 16.470019531250003 13.794531249999999Q16.86865234375 14.023046874999999 17.1009765625 14.458496093749998Q17.333300781250003 14.893945312499998 17.333300781250003 15.510937499999999Q17.333300781250003 16.013671875 17.174609375000003 16.39580078125Q17.015917968750003 16.7779296875 16.74169921875 17.026757812499998L17.28759765625 17.71484375H16.56396484375L16.25166015625 17.326367187499997Q15.936816406250001 17.45078125 15.568652343750001 17.45078125ZM15.329980468750001 16.099999999999998H15.992675781250002L16.266894531250003 16.4529296875Q16.401464843750002 16.2955078125 16.473828125000004 16.05810546875Q16.546191406250003 15.820703124999998 16.546191406250003 15.510937499999999Q16.546191406250003 14.899023437499999 16.2783203125 14.576562499999998Q16.01044921875 14.254101562499999 15.568652343750001 14.254101562499999Q15.129394531250002 14.254101562499999 14.860253906250001 14.577832031249999Q14.591113281250001 14.901562499999999 14.591113281250001 15.510937499999999Q14.591113281250001 16.1177734375 14.860253906250001 16.440234375Q15.129394531250002 16.7626953125 15.568652343750001 16.7626953125Q15.698144531250001 16.7626953125 15.812402343750001 16.734765624999998Z\" fill=\"#D29713\"></path></svg>"
  },
  {
    "key": "res-toppers",
    "label": "Toppers Copies",
    "category": "resource",
    "tags": [
      "toppers",
      "pdf",
      "resources"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M8 7.5h8M8 10.5h8M8 13.5h3.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><polygon points=\"15.00,13.50 15.79,15.41 17.85,15.57 16.28,16.92 16.76,18.93 15.00,17.85 13.24,18.93 13.72,16.92 12.15,15.57 14.21,15.41\" stroke=\"#D29713\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polygon></svg>"
  },
  {
    "key": "ca-daily-prelims",
    "label": "Daily Prelims",
    "category": "module",
    "tags": [
      "ca",
      "prelims"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"4.5\" y=\"3\" width=\"15\" height=\"18\" rx=\"2.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M9.7 9.6a2.3 2.3 0 1 1 3.2 2.1c-.6.3-.9.8-.9 1.5v.4\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"16.6\" r=\"0.8\" fill=\"#D29713\"></circle></svg>"
  },
  {
    "key": "ca-daily-mains",
    "label": "Daily Mains",
    "category": "module",
    "tags": [
      "ca",
      "mains"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M5 19.5V5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 5.5h1.5M19 9h1.5M19 12.5h1.5M19 16h1.5\" stroke=\"#D29713\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 7.5h6\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "ca-daily-quiz",
    "label": "Daily Quiz",
    "category": "module",
    "tags": [
      "ca",
      "quiz"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"4\" y=\"2.5\" width=\"16\" height=\"19\" rx=\"2\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><circle cx=\"7.4\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"10.5\" cy=\"7.2\" r=\"1.55\" fill=\"#D29713\"></circle><circle cx=\"13.6\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"16.7\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"7.4\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"10.5\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"13.6\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"16.7\" cy=\"12\" r=\"1.55\" fill=\"#D29713\"></circle><circle cx=\"7.4\" cy=\"16.8\" r=\"1.55\" fill=\"#D29713\"></circle><circle cx=\"10.5\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"13.6\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"16.7\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle></svg>"
  },
  {
    "key": "ca-magazines",
    "label": "CA Magazines",
    "category": "module",
    "tags": [
      "ca",
      "magazine"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M8 5.2 13.8 3.6a1.2 1.2 0 0 1 1.5.8l.4 1.3\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><rect x=\"5\" y=\"6\" width=\"13\" height=\"15.5\" rx=\"1.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M8 9.5h7\" stroke=\"#D29713\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 13h7M8 16h4.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "ca-mains-mag",
    "label": "CA Mains Magazine",
    "category": "module",
    "tags": [
      "ca",
      "mains"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5z\" stroke=\"#163C68\"></path><path d=\"M7.5 17l3-3.5 2 2 1.5-1.5 2.5 3z M7.5 7h9\" stroke=\"#163C68\"></path><path d=\"M15 10.5a1.2 1.2 0 1 0 0 .01\" stroke=\"#D29713\"></path></svg>"
  },
  {
    "key": "ca-videos",
    "label": "CA Videos",
    "category": "module",
    "tags": [
      "ca",
      "videos"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><rect x=\"2.5\" y=\"4.5\" width=\"19\" height=\"15\" rx=\"2.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><path d=\"M6.5 9v6l5-3Z\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14.5 9.5h3.5M14.5 12h3.5M14.5 14.5h2.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "ca-browse-topic",
    "label": "Browse Topic",
    "category": "module",
    "tags": [
      "ca",
      "topics"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M3 11.5V4.5A1.5 1.5 0 0 1 4.5 3h7l9 9-8.5 8.5Z\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"7.5\" cy=\"7.5\" r=\"1.4\" stroke=\"#D29713\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle></svg>"
  },
  {
    "key": "ca-infographic",
    "label": "Infographic",
    "category": "ui",
    "tags": [
      "ca",
      "visual"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z\" stroke=\"#163C68\"></path><path d=\"M12 7l1.5 3.2 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z\" stroke=\"#D29713\"></path></svg>"
  },
  {
    "key": "ca-video-play",
    "label": "Video Lecture",
    "category": "ui",
    "tags": [
      "video"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 4.5H6.5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-14a1 1 0 0 0-1-1H16M8.5 3h7v3h-7z\" stroke=\"#163C68\"></path><path d=\"M8.5 10h7M8.5 13h7M8.5 16h4\" stroke=\"#163C68\"></path><path d=\"M14 18.5l3-3\" stroke=\"#D29713\"></path></svg>"
  },
  {
    "key": "test-series-clock",
    "label": "Test Series",
    "category": "test",
    "tags": [
      "test",
      "series"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#FFFFFF\" stroke=\"#163C68\" stroke-width=\"1.6\"></circle><path d=\"M18 12a6 6 0 0 1-10.2 4.3M6 12a6 6 0 0 1 10.2-4.3\" stroke=\"#163C68\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16.4 5v2.9h-2.9M7.6 19v-2.9h2.9\" stroke=\"#163C68\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9.4 12.1l1.6 1.6 3.1-3.3\" stroke=\"#D29713\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "book-full-length",
    "label": "Full Length & Booklet",
    "category": "test",
    "tags": [
      "test",
      "full"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#FFFFFF\" stroke=\"#163C68\" stroke-width=\"1.6\"></circle><rect x=\"7.5\" y=\"5.5\" width=\"9\" height=\"13\" rx=\"1.3\" stroke=\"#163C68\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></rect><circle cx=\"10.3\" cy=\"9.6\" r=\"1.1\" fill=\"#D29713\"></circle><circle cx=\"13.7\" cy=\"9.6\" r=\"0.9\" stroke=\"#163C68\" stroke-width=\"1.3\" fill=\"none\"></circle><circle cx=\"10.3\" cy=\"14.4\" r=\"0.9\" stroke=\"#163C68\" stroke-width=\"1.3\" fill=\"none\"></circle><circle cx=\"13.7\" cy=\"14.4\" r=\"1.1\" fill=\"#D29713\"></circle></svg>"
  },
  {
    "key": "full-length",
    "label": "Full Length Paper",
    "category": "test",
    "tags": [
      "test",
      "full"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 20.5H6.5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V11\" stroke=\"#163C68\"></path><path d=\"M8.5 7.5h6M8.5 10.5h6M8.5 13.5h3\" stroke=\"#163C68\"></path><path d=\"M14.5 13h5M14.5 21h5M15 13c0 2 2 2.5 2 4c0 1.5-2 2-2 4M19 13c0 2-2 2.5-2 4c0 1.5 2 2 2 4\" stroke=\"#D29713\"></path></svg>"
  },
  {
    "key": "mcq-sheet",
    "label": "MCQ Practice",
    "category": "test",
    "tags": [
      "mcq",
      "prelims"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><circle cx=\"6\" cy=\"7\" r=\"1.6\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><circle cx=\"6\" cy=\"12\" r=\"1.6\" fill=\"#D29713\" stroke=\"#D29713\" stroke-width=\"1.5\"></circle><circle cx=\"6\" cy=\"17\" r=\"1.6\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></circle><path d=\"M10 7h9.5M10 12h9.5M10 17h9.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "pdf-doc",
    "label": "PDF Document",
    "category": "ui",
    "tags": [
      "pdf",
      "download"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"><path d=\"M14 2.5H6.5A1.5 1.5 0 0 0 5 4v16a1.5 1.5 0 0 0 1.5 1.5h4M19 13V7.5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 2.5v5h5\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6.2894531250000005 13.0V8.92578125H7.878125000000001Q8.34296875 8.92578125 8.668359375000001 9.1021484375Q8.99375 9.278515625 9.1646484375 9.5888671875Q9.335546875 9.89921875 9.335546875 10.301171875Q9.335546875 10.705859375 9.1619140625 11.0134765625Q8.98828125 11.32109375 8.657421875 11.494726562499999Q8.326562500000001 11.668359375 7.858984375 11.668359375H7.1234375000000005V13.0ZM7.1234375000000005 10.995703125H7.7250000000000005Q8.107812500000001 10.995703125 8.291015625 10.8015625Q8.47421875 10.607421875 8.47421875 10.301171875Q8.47421875 9.9921875 8.291015625 9.803515625Q8.107812500000001 9.61484375 7.722265625 9.61484375H7.1234375000000005ZM11.35078125 13.0H9.91796875V8.92578125H11.364453125Q11.976953125 8.92578125 12.418554687499999 9.1705078125Q12.86015625 9.415234375 13.098046875 9.870507812500001Q13.3359375 10.32578125 13.3359375 10.96015625Q13.3359375 11.597265625 13.098046875 12.05390625Q12.86015625 12.510546875 12.414453125 12.7552734375Q11.96875 13.0 11.35078125 13.0ZM10.751953125 12.280859375H11.309765625Q11.89765625 12.280859375 12.201171875 11.963671875Q12.5046875 11.646484375 12.5046875 10.96015625Q12.5046875 10.2765625 12.2025390625 9.9607421875Q11.900390625 9.644921875 11.315234375 9.644921875H10.751953125ZM13.962109375 13.0V8.92578125H16.641796875V9.617578125H14.79609375V10.755078125H16.461328125V11.4359375H14.79609375V13.0Z\" fill=\"#D29713\"></path><path d=\"M17 15v6.5M14.2 18.8 17 21.5l2.8-2.7\" stroke=\"#163C68\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"
  },
  {
    "key": "video-courses",
    "label": "Video Courses",
    "category": "module",
    "tags": [
      "courses"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2.5\" y=\"4\" width=\"19\" height=\"13\" rx=\"2\" stroke=\"#163C68\"/><path d=\"M8 21h8M12 17v4\" stroke=\"#163C68\"/><path d=\"M10 8.2v5.6l4.6-2.8Z\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "tests",
    "label": "Tests",
    "category": "module",
    "tags": [
      "tests",
      "omr"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"2.5\" width=\"16\" height=\"19\" rx=\"2\" stroke=\"#163C68\"/><circle cx=\"7.4\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"10.5\" cy=\"7.2\" r=\"1.55\" fill=\"#D29713\" stroke=\"none\"/><circle cx=\"13.6\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"16.7\" cy=\"7.2\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"7.4\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"10.5\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"13.6\" cy=\"12\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"16.7\" cy=\"12\" r=\"1.55\" fill=\"#D29713\" stroke=\"none\"/><circle cx=\"7.4\" cy=\"16.8\" r=\"1.55\" fill=\"#D29713\" stroke=\"none\"/><circle cx=\"10.5\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"13.6\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/><circle cx=\"16.7\" cy=\"16.8\" r=\"1.05\" stroke=\"#163C68\" stroke-width=\"1.1\"/></svg>"
  },
  {
    "key": "current-affairs",
    "label": "Current Affairs",
    "category": "module",
    "tags": [
      "ca",
      "news"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 5.2 13.8 3.6a1.2 1.2 0 0 1 1.5.8l.4 1.3\" stroke=\"#163C68\"/><rect x=\"5\" y=\"6\" width=\"13\" height=\"15.5\" rx=\"1.5\" stroke=\"#163C68\"/><path d=\"M8 9.5h7\" stroke=\"#D29713\" stroke-width=\"2\"/><path d=\"M8 13h7M8 16h4.5\" stroke=\"#163C68\"/></svg>"
  },
  {
    "key": "resources",
    "label": "Resources",
    "category": "module",
    "tags": [
      "books",
      "library"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6.5c-2.3-1.5-5.4-2-8-1.5v13c2.6-.5 5.7 0 8 1.5 2.3-1.5 5.4-2 8-1.5V5c-2.6-.5-5.7 0-8 1.5Zm0 0v13\" stroke=\"#163C68\"/><path d=\"M15.3 5.4v5l1.3-1 1.3 1V5.1\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "mentorship",
    "label": "Mentorship",
    "category": "module",
    "tags": [
      "mentor",
      "coaching"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8\" cy=\"6\" r=\"2.5\" stroke=\"#163C68\"/><path d=\"M4 14v-1.5a4 4 0 0 1 8 0V14\" stroke=\"#163C68\"/><circle cx=\"16.5\" cy=\"8\" r=\"2\" stroke=\"#D29713\"/><path d=\"M13.5 15v-1a3 3 0 0 1 6 0v1\" stroke=\"#D29713\"/><path d=\"M4 21c5 0 9-1 13-3.5\" stroke=\"#163C68\" stroke-dasharray=\"0.1 2.6\"/></svg>"
  },
  {
    "key": "self-study",
    "label": "Self-Study",
    "category": "module",
    "tags": [
      "study",
      "plan"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\" stroke=\"#163C68\"/><path d=\"M6 14a3.5 3.5 0 0 1 7 0\" stroke=\"#163C68\"/><path d=\"M9.5 14l1.8-2\" stroke=\"#D29713\"/><path d=\"M16 16.5v-3M18.5 16.5v-6M6 17h7\" stroke=\"#163C68\"/></svg>"
  },
  {
    "key": "marathon-flag",
    "label": "Marathon Flag",
    "category": "module",
    "tags": [
      "marathon",
      "starting soon"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 21V3.5\" stroke=\"#163C68\"/><path d=\"M6 4.5h11l-2.5 3.5 2.5 3.5H6\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "my-profile",
    "label": "My Profile",
    "category": "ui",
    "tags": [
      "account",
      "user"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"8\" r=\"4\" stroke=\"#163C68\"/><path d=\"M4 21c0-4 4-6 8-6s8 2 8 6\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "my-doubts",
    "label": "My Doubts",
    "category": "ui",
    "tags": [
      "doubts",
      "questions"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v11H9l-5 4z\" stroke=\"#163C68\"/><path d=\"M10 9.5a2 2 0 1 1 2.5 1.9c-.4.2-.5.5-.5.9M12 14h.01\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "my-uploads",
    "label": "My Uploads",
    "category": "ui",
    "tags": [
      "upload",
      "answers"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 17v3h16v-3\" stroke=\"#163C68\"/><path d=\"M12 15V4M8 8l4-4 4 4\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "my-books",
    "label": "My Books",
    "category": "ui",
    "tags": [
      "books",
      "bookmarks"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z\" stroke=\"#163C68\"/><path d=\"M15 8h3\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "evaluations",
    "label": "Evaluations",
    "category": "ui",
    "tags": [
      "pending",
      "review"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 4.5H6.5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-14a1 1 0 0 0-1-1H16M8.5 3h7v3h-7z\" stroke=\"#163C68\"/><path d=\"M12 10v4l2 1.5\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "my-purchases",
    "label": "My Purchases",
    "category": "ui",
    "tags": [
      "orders",
      "bag"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 7h14l-1 13H6z\" stroke=\"#163C68\"/><path d=\"M9 7a3 3 0 0 1 6 0\" stroke=\"#D29713\"/></svg>"
  },
  {
    "key": "support",
    "label": "Support",
    "category": "ui",
    "tags": [
      "help",
      "headset"
    ],
    "svgContent": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 13v-1a8 8 0 0 1 16 0v1\" stroke=\"#163C68\"/><path d=\"M4 13h3v5H5a1 1 0 0 1-1-1zM20 13h-3v5h2a1 1 0 0 0 1-1z\" stroke=\"#D29713\"/></svg>"
  }
];

export const UNIFORM_ICON_MAP: Record<string, UniformIconItem> = Object.fromEntries(
    UNIFORM_ICONS.map((icon) => [icon.key, icon])
);

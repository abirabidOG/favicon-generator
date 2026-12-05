export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "What is a favicon?",
    answer:
      "A favicon (favorite icon) is the small website icon displayed in browser tabs, bookmark lists, history menus, and Google search results. Modern websites also pair it with touch and home screen icons so the brand mark looks crisp when visitors save the site to an iPhone, iPad, or Android device.",
  },
  {
    question: "What size should my logo be?",
    answer:
      "Upload a square logo with comfortable padding—ideally a vector SVG or a high-resolution PNG/JPG at least 512×512 pixels. If your uploaded logo is wider or taller than it is square, the generator automatically centers it inside a square canvas so nothing is stretched or cropped.",
  },
  {
    question: "What is in the ZIP?",
    answer:
      "The ZIP archive contains 8 ready-to-deploy files: a multi-size favicon.ico (embedding 16×16, 32×32, and 48×48 frames), favicon-16x16.png, favicon-32x32.png, favicon-48x48.png, apple-touch-icon.png (180×180), android-chrome-192x192.png, android-chrome-512x512.png, and site.webmanifest.",
  },
  {
    question: "Do I need the manifest file?",
    answer:
      "Yes, including site.webmanifest is strongly recommended. Android Chrome and modern Progressive Web Apps (PWAs) read this JSON file to locate your 192×192 and 512×512 icons, set your theme color, and support adaptive 'any maskable' icon framing.",
  },
  {
    question: "Is my logo uploaded anywhere?",
    answer:
      "No. Everything runs 100% client-side inside your web browser using the HTML5 Canvas API and JavaScript binary packaging. Your logo file never leaves your device, is never sent to any server, and zero watermarks or sign-ups are ever required.",
  },
];

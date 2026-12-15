/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Formspree form ID for the contact form (the part after formspree.io/f/). */
  readonly VITE_FORMSPREE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

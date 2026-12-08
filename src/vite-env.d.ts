/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional JSON endpoint for the contact form (Formspree, Web3Forms, own API…). */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

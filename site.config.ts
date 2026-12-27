/** Everything a teacher may need to change lives in this file. */
export const siteConfig = {
  /** Page address. Change `site` and `base` together if you add a custom domain. */
  site: 'https://firedash.github.io',
  base: '/physics-playground',

  feedback: {
    /** Web app address from Apps Script. Leave blank to keep answers on the student's device. */
    endpoint: '',
    /** Same value as WRITE_KEY in backend/apps-script/Code.gs. It is visible to anyone, so it is not a password. */
    key: '',
    /**
     * 'on-send'    nothing leaves the device until the student taps Send
     * 'class-code' also sends anonymous usage for every session on a device that has a class code
     */
    telemetry: 'on-send' as 'on-send' | 'class-code',
  },

  /** The first language is the default. Text missing from another language falls back to it. */
  languages: [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
  ],
};
export type Lang = 'en' | 'hi';

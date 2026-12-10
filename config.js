/* ==========================================================
   Solvera Media Africa — site configuration
   Edit ONLY this file to set contact details, social links
   and the form endpoint. Leave a value empty ("") to hide it.
   ========================================================== */
window.SOLVERA_CONFIG = {
  // Public contact details (none are invented — fill in your own)
  email: "",
  phone: "",
  address: "",

  // Social links — full URLs, e.g. "https://www.instagram.com/yourhandle"
  social: {
    instagram: "",
    linkedin: "",
    facebook: "",
    x: "",
    youtube: "",
    tiktok: ""
  },

  // Enquiry submissions are saved by the private MongoDB-backed Netlify Function.
  enquiryEndpoint: "/.netlify/functions/inquiries",

  // Optional: path to a logo file once you add it (e.g. "assets/logo.svg").
  // Leave empty to show the text wordmark placeholder.
  logoLight: "",   // logo for dark backgrounds
  logoDark: ""     // logo for light backgrounds
};

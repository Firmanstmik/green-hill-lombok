import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { openingLanguage } from "./contexts/LanguageContext";
import { loadLanguage } from "./lib/i18n/languages";
import "./index.css";
/* Component stylesheets on the design tokens; after index.css so they lead. */
import "./styles/gh-collection.css";
import "./styles/gh-type.css";
import "./styles/gh-nav.css";
import "./styles/gh-menu.css";
import "./styles/gh-buttons.css";
import "./styles/gh-footer.css";
import "./styles/gh-home.css";
import "./styles/gh-opportunities.css";
import "./styles/gh-lombok.css";
import "./styles/gh-buying.css";
import "./styles/gh-notes.css";
import "./styles/gh-private.css";
import "./styles/gh-form.css";
import "./styles/gh-enquire.css";
import "./styles/gh-about.css";
import "./styles/gh-property.css";
import "./styles/gh-motion.css";
import "./styles/gh-trace.css";
import "./styles/gh-mobile.css";

/* index.html already shows the logo; the page takes over once its styles and words are here. */
Promise.all([window.__ghCss, loadLanguage(openingLanguage(window.location.pathname)).catch(() => undefined)]).then(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});

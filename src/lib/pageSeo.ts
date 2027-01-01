/**
 * Search and sharing words for the pages whose copy has none of its own. What
 * Reece publishes under "Search & sharing" always wins. Relative imports only:
 * the link-preview middleware uses this too.
 */
export const PAGE_SEO: Record<string, Record<string, { title: string; description: string }>> = {
  '': {
    en: { title: 'Green Hill Lombok | Land, villas and development in South Lombok', description: 'Land, villas and development opportunities in Lombok, visited and chosen in person. Start with a conversation with Reece.' },
    id: { title: 'Green Hill Lombok | Lahan, villa, dan pengembangan di Lombok Selatan', description: 'Peluang lahan, villa, dan pengembangan di Lombok, dikunjungi dan dipilih langsung. Mulai dengan percakapan bersama Reece.' },
    nl: { title: 'Green Hill Lombok | Grond, villa’s en ontwikkeling in Zuid-Lombok', description: 'Grond, villa’s en ontwikkelkansen op Lombok, persoonlijk bezocht en gekozen. Begin met een gesprek met Reece.' },
    es: { title: 'Green Hill Lombok | Terrenos, villas y desarrollo en el sur de Lombok', description: 'Terrenos, villas y oportunidades de desarrollo en Lombok, visitados y elegidos en persona. Empiece con una conversación con Reece.' },
  },
  '/properties': {
    en: { title: 'Land, villas and development plots in Lombok | Green Hill', description: 'A considered selection of land, villas and development plots in Lombok. Each one is chosen on the ground, not taken from a marketplace.' },
    id: { title: 'Lahan, villa, dan kavling pengembangan di Lombok | Green Hill', description: 'Seleksi lahan, villa, dan kavling pengembangan di Lombok. Semuanya dipilih langsung di lapangan, bukan dari katalog marketplace.' },
    nl: { title: 'Grond, villa’s en ontwikkelkavels op Lombok | Green Hill', description: 'Een doordachte selectie grond, villa’s en ontwikkelkavels op Lombok. Ter plaatse gekozen, niet uit een marktplaats.' },
    es: { title: 'Terrenos, villas y parcelas en Lombok | Green Hill', description: 'Una selección cuidada de terrenos, villas y parcelas de desarrollo en Lombok. Elegidos sobre el terreno, no de un portal.' },
  },
  '/buying-in-lombok': {
    en: { title: 'Buying land and property in Lombok | Green Hill', description: 'How buying in Lombok works for international buyers: what to check, which questions to ask and how Green Hill helps from first call to site visit.' },
    id: { title: 'Membeli lahan dan properti di Lombok | Green Hill', description: 'Cara membeli di Lombok bagi pembeli internasional: apa yang perlu dicek, apa yang perlu ditanyakan, dan bagaimana Green Hill membantu hingga kunjungan lokasi.' },
    nl: { title: 'Grond en vastgoed kopen op Lombok | Green Hill', description: 'Hoe kopen op Lombok werkt voor internationale kopers: wat u controleert, welke vragen u stelt en hoe Green Hill helpt tot en met het bezoek.' },
    es: { title: 'Comprar terreno y propiedades en Lombok | Green Hill', description: 'Cómo funciona comprar en Lombok para compradores internacionales: qué comprobar, qué preguntar y cómo ayuda Green Hill hasta la visita.' },
  },
};

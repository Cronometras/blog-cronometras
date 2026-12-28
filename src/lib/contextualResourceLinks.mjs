// Editorial cross-links for selected Firestore articles. The source documents
// stay untouched, avoiding a live database edit and preserving other content.
export const WIP_GUIDE = 'https://prodcont.com/recursos/reducir-wip-y-esperas/';
const links = {
  "es/balanceo-de-lineas-optimizando-la-eficiencia-en-procesos-de-manufactura": {
    "anchor": "El balanceo busca igualar los tiempos de trabajo",
    "para": "Antes de redistribuir tareas, conviene medir las acumulaciones de trabajo en curso (WIP) y las esperas que aparecen entre estaciones. La [guía gratuita de ProdCont para reducir el WIP y las esperas](https://prodcont.com/recursos/reducir-wip-y-esperas/) incluye una ficha de observación y un registro de interrupciones para realizar este diagnóstico en planta."
  },
  "en/line-balancing-optimizing-efficiency-in-manufacturing-processes": {
    "anchor": "Balancing seeks to equalize work times",
    "para": "Before redistributing tasks, measure work-in-process (WIP) accumulation and waiting between stations. ProdCont’s [free field guide to reducing WIP and waiting times (in Spanish)](https://prodcont.com/recursos/reducir-wip-y-esperas/) provides an observation worksheet and interruption log to support this shop-floor diagnosis."
  },
  "es/beneficios-y-desafios-de-implementar-el-lean-manufacturing-en-su-empresa": {
    "anchor": "Estas herramientas y técnicas son utilizadas",
    "para": "Para empezar con una observación práctica del desperdicio, descarga la [guía gratuita de ProdCont sobre trabajo en curso (WIP) y esperas](https://prodcont.com/recursos/reducir-wip-y-esperas/). Incluye fichas imprimibles para detectar acumulaciones, registrar interrupciones y priorizar acciones de mejora."
  },
  "en/benefits-and-challenges-of-implementing-lean-manufacturing-in-your-company": {
    "anchor": "These tools and techniques are used together",
    "para": "For a practical first step in waste observation, download ProdCont’s [free field guide to work-in-process (WIP) and waiting times (in Spanish)](https://prodcont.com/recursos/reducir-wip-y-esperas/). Its printable worksheets help identify accumulation, log interruptions and prioritize improvements."
  },
  "es/como-reducir-el-tiempo-de-entrega-para-mejorar-la-productividad-competitividad-y-eficiencia-de-su-empresa": {
    "anchor": "- Los tiempos de espera son",
    "para": "Para distinguir el tiempo que aporta valor del que una pieza pasa esperando, registra también el inventario en curso (WIP). La [guía gratuita de ProdCont para reducir el WIP y las esperas en producción](https://prodcont.com/recursos/reducir-wip-y-esperas/) incluye una ficha cuantitativa de WIP y un registro de interrupciones para observar estas pérdidas en el taller."
  },
  "en/how-to-reduce-lead-time-to-improve-productivity-competitiveness-and-efficiency-of-your-company": {
    "anchor": "- Waiting times are",
    "para": "To distinguish processing time from the time a part spends waiting, also record work-in-process (WIP) inventory. ProdCont’s [free guide to reducing WIP and waiting times in production (in Spanish)](https://prodcont.com/recursos/reducir-wip-y-esperas/) contains a quantitative WIP worksheet and an interruption log for observing these losses on the shop floor."
  }
};

export function addContextualResourceLink(slug, content) {
  const entry = Object.hasOwn(links,slug) ? links[slug] : null;
  if (!entry || content.includes(WIP_GUIDE)) return content;
  const lines = content.split('\n');
  const index = lines.findIndex(line => line.includes(entry.anchor));
  if (index < 0) return content.trimEnd() + '\n\n' + entry.para + '\n';
  lines.splice(index + 1, 0, '', entry.para);
  return lines.join('\n');
}

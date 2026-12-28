import test from 'node:test';
import assert from 'node:assert/strict';
import { addContextualResourceLink, WIP_GUIDE } from '../src/lib/contextualResourceLinks.mjs';
const selected = [["es/balanceo-de-lineas-optimizando-la-eficiencia-en-procesos-de-manufactura","El balanceo busca igualar los tiempos de trabajo"],["en/line-balancing-optimizing-efficiency-in-manufacturing-processes","Balancing seeks to equalize work times"],["es/beneficios-y-desafios-de-implementar-el-lean-manufacturing-en-su-empresa","Estas herramientas y técnicas son utilizadas"],["en/benefits-and-challenges-of-implementing-lean-manufacturing-in-your-company","These tools and techniques are used together"],["es/como-reducir-el-tiempo-de-entrega-para-mejorar-la-productividad-competitividad-y-eficiencia-de-su-empresa","- Los tiempos de espera son"],["en/how-to-reduce-lead-time-to-improve-productivity-competitiveness-and-efficiency-of-your-company","- Waiting times are"]];
test('contextual link only on selected slugs, localized, anchored and idempotent', () => {
  for (const [slug,anchor] of selected) {
    const source = '# Original\n\n'+anchor+' and rest of the paragraph.\n\n## Next';
    const result = addContextualResourceLink(slug,source);
    assert.ok(result.indexOf(WIP_GUIDE)>result.indexOf(anchor));
    assert.ok(result.indexOf(WIP_GUIDE)<result.indexOf('## Next'));
    assert.equal(result.split(WIP_GUIDE).length,2);
    assert.equal(addContextualResourceLink(slug,result),result);
    if(slug.startsWith('en/')) assert.ok(result.includes('(in Spanish)'));
    const fallback = addContextualResourceLink(slug,'# Retitled article');
    assert.match(fallback,/reducir-wip-y-esperas/);
  }
  assert.equal(addContextualResourceLink('es/unrelated','original'),'original');
  assert.equal(addContextualResourceLink('__proto__','original'),'original');
});

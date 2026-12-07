(() => {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(q) {
    if (!q.decision) return '<p class="note">Legacy question snapshot: this review preserves the content as it appeared during the attempt.</p>';
    const flow=q.diagram || [], heading=`Decision flow: ${q.title}`;
    return `<section class="decision-explainer" aria-label="Architecture and trade-offs">
      <h3>Why this is the best fit</h3><p>${escape(q.decision)}</p>
      ${q.caveat?`<p class="decision-caveat"><strong>${q.correct.length>1?'Limits of the individual controls:':'Trade-off accepted:'}</strong> ${escape(q.caveat)}</p>`:''}
      ${flow.length?`<figure class="architecture"><figcaption>${escape(heading)}</figcaption><ol aria-label="${escape(heading)}">${flow.map((node,i)=>`<li><span class="flow-step">${i+1}</span>${escape(node)}</li>`).join('')}</ol><p class="note">Conceptual decision flow; networking, permissions, and failure handling still need implementation.</p></figure>`:''}
      <details class="comparison" open><summary>Compare the alternatives</summary><div class="table-scroll" role="region" aria-label="Service comparison" tabindex="0"><table><thead><tr><th scope="col">Option</th><th scope="col">When it fits</th><th scope="col">Cost or limitation</th></tr></thead><tbody>${q.options.map(o=>`<tr class="${q.correct.includes(o.id)?'best-fit':''}"><th scope="row">${escape(o.id)}${q.correct.includes(o.id)?' · Best fit':''}</th><td>${escape(o.fit || o.text)}</td><td>${escape(o.tradeoff || o.why)}</td></tr>`).join('')}</tbody></table></div></details>
      ${q.references?.length?`<details class="related-docs"><summary>Supporting AWS references</summary><ul>${q.references.map(url=>`<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(new URL(url).pathname.split('/').pop().replace('.html','').replace(/[-_]/g,' '))}</a></li>`).join('')}</ul></details>`:''}
      <p class="note">Original practice scenario · content revision ${escape(q.revision || '2')}. Documentation supports the service behavior; the recommendation depends on this scenario’s stated constraints.</p>
    </section>`;
  }
  window.CloudSprintReview={render};
})();

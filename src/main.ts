import {LitElement,html,nothing,unsafeCSS} from 'lit'
import {repeat} from 'lit/directives/repeat.js'
import styles from './style.css?inline'
import './style.css'
import {Desk,select,categories,stages,value,formatDate,type State} from './desk'
const count=(state:State)=>Object.fromEntries(stages.map(stage=>[stage,state.records.filter(r=>r.stage===stage).length]))
class VendorChangeDesk extends LitElement {
 static styles=unsafeCSS(styles)
 static properties={view:{state:true}}
 private desk=new Desk()
 private stop?:()=>void
 private unsubscribe?:()=>void
 declare private view:State
 constructor(){super();this.view=this.desk.state}
 connectedCallback(){super.connectedCallback();this.unsubscribe=this.desk.subscribe(s=>{this.view=s});this.stop=this.desk.start()}
 disconnectedCallback(){this.stop?.();this.unsubscribe?.();super.disconnectedCallback()}
 render(){
  const {desk,view:s}=this
  const visible=select(s.records,s.query,s.filter,s.sort)
  const totals=count(s)
  return html`
<header class="top"><div class="wrap bar"><a class="brand" href="#board"><span class="mark" aria-hidden="true">◇</span>Vendor Model Change Notice</a><nav aria-label="Workspace"><a href="#board" aria-current=${s.page==='board' ? 'page' : null}>Notices</a><a href="#guide" aria-current=${s.page==='guide' ? 'page' : null}>Review guide</a><a href="#evidence">Accepted changes</a></nav></div></header>
<main class="wrap">
${s.page==='board'?html`
<section class="hero"><div><p class="eyebrow">SUPPLIER CHANGE CONTROL / WORK QUEUE</p><h1>Vendor Model Change Notice</h1><p class="lead">Track supplier changes to automated services and confirm every affected team has reviewed the impact.</p></div><button type="button" @click=${(e:Event)=>{desk.edit()}}>New change notice</button></section>
<section class="stats" aria-label="Change notices by stage">${repeat(stages,stage=>stage,stage=>html`<div class="stat"><span class="stat-label">${stage}</span><strong>${totals[stage] ?? 0}</strong></div>`)}</section>
<section class="panel" aria-labelledby="term-queue"><div class="panel-head"><h2 id="term-queue">Change notice queue</h2><span>${visible.length} visible</span></div>
<div class="filters"><label>Search records<input type="search" placeholder="Title, coordinator or reference" .value=${s.query} @input=${(e:Event)=>{desk.set({query:value(e)})}} /></label><label>Change type<select aria-label="Change type" .value=${s.filter} @change=${(e:Event)=>{desk.set({filter:value(e)})}}><option value="">All change types</option>${repeat(categories,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Sort by<select aria-label="Sort by" .value=${s.sort} @change=${(e:Event)=>{desk.set({sort:value(e)})}}><option value="due">Due date</option><option value="title">Title</option><option value="amount">Pending team acknowledgements (high to low)</option></select></label></div>
${s.success?html`<p role="status" class="success">${s.success}</p>`:nothing}
${s.error?html`<p role="alert">${s.error}</p><button type="button" @click=${(e:Event)=>{desk.load()}}>Reload list</button>`:nothing}
${s.loading?html`<p role="status">Loading records…</p>`:nothing}
${!s.loading && !s.error && visible.length===0?html`<p class="empty">No records match. Change the search or category.</p>`:nothing}
<ul class="records">${repeat(visible,row=>row.id,row=>html`<li><div><strong>${row.title}</strong><small>${row.owner} · ${row.context}</small><small class="measurement">Pending team acknowledgements: ${row.amount}</small></div><span class="pill">${row.category}</span><span>${row.stage}</span><span>${formatDate(row.due)}</span><button type="button" class="secondary" @click=${(e:Event)=>{desk.edit(row)}} aria-label=${'Edit '+row.title}>Edit</button></li>`)}</ul></section>`:nothing}
${s.page==='editor'?html`<div class="inner"><a href="#board">← Back to notices</a><p class="eyebrow">SUPPLIER CHANGE CONTROL / RECORD</p><h1>${s.id?'Edit record':'New record'}</h1><form class="panel form" @submit=${(e:Event)=>{desk.save(e)}}>
<label>Change notice title<input required type="text" maxLength="100" .value=${s.draft.title} @input=${(e:Event)=>{desk.field('title',e)}} /></label><label>Review coordinator<input required type="text" maxLength="80" .value=${s.draft.owner} @input=${(e:Event)=>{desk.field('owner',e)}} /></label><label>Change type<select aria-label="Change type" .value=${s.draft.category} @change=${(e:Event)=>{desk.field('category',e)}}>${repeat(categories,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Stage<select aria-label="Stage" .value=${s.draft.stage} @change=${(e:Event)=>{desk.field('stage',e)}}>${repeat(stages,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Notice reference<input required type="text" maxLength="100" .value=${s.draft.context} @input=${(e:Event)=>{desk.field('context',e)}} /></label><label>Pending team acknowledgements<input type="number" required min="0" max="80" step="1" .value=${s.draft.amount??''} @input=${(e:Event)=>desk.field('amount',e)} /></label><label>Due date<input required type="date"  .value=${s.draft.due} @input=${(e:Event)=>{desk.field('due',e)}} /></label>
<label class="wide">Impact notes and rollout decision<textarea required maxLength="500" rows="3" .value=${s.draft.notes} @input=${(e:Event)=>{desk.field('notes',e)}}></textarea></label><p class="wide help">Collect all team acknowledgements before accepting the change.</p>
${s.error?html`<p role="alert" class="wide">${s.error}</p>`:nothing}
<div class="wide form-actions"><button type="submit" .disabled=${s.saving}>${s.saving?'Saving…':'Save record'}</button><a href="#board">Cancel</a></div></form></div>`:nothing}
${s.page==='guide'?html`<div class="inner"><p class="eyebrow">SUPPLIER CHANGE CONTROL / PLAYBOOK</p><h1>Review a supplier change before rollout</h1><article class="panel guide"><h2>Review checklist</h2><p>Record what changed, which teams use the service, and the vendor’s scheduled rollout date. Use sample notices only and do not paste contracts.</p><h2>Before closing a record</h2><p>Accept the change only when every affected team has acknowledged it. Record the agreed decision and rollout condition.</p><a href="https://commission.europa.eu/topics/business-and-industry/contract-rules/digital-contracts/innovative-technologies-and-data-contracts_en">Read the official background</a></article></div>`:nothing}
${s.page==='evidence'?html`
<div class="inner"><p class="eyebrow">SUPPLIER CHANGE CONTROL / COMPLETED WORK</p><h1>Accepted changes</h1>
<p class="lead">Read closeout evidence alongside the original reference and owner.</p>
<button type="button" class="export" @click=${()=>desk.downloadEvidence()} ?disabled=${!totals[stages[2]]}>Download evidence CSV</button>
<div class="evidence-grid">
${s.loading?html`<p role="status">Loading evidence…</p>`:nothing}
${s.error?html`<p role="alert">Evidence could not load. Return to the queue and reload the list.</p>`:nothing}
${!s.loading && !s.error && !visible.some(row=>row.stage===stages[2])?html`<p>No closed records to show yet.</p>`:nothing}
${repeat(visible.filter(r=>r.stage===stages[2]),r=>r.id,row=>html`<article class="panel"><h2>${row.title}</h2><small>${row.owner} · ${row.context}</small><p>${row.notes}</p><button class="secondary" @click=${()=>desk.edit(row)}>Review record</button></article>`)}
</div><p><a href="#board">Back to notices</a></p></div>`:nothing}
</main><footer class="wrap footer">Vendor Model Change Notice <span>·</span> Sample workspace</footer>`
 }
}
customElements.define('vendor-model-notice',VendorChangeDesk)
document.getElementById('app')!.append(document.createElement('vendor-model-notice'))

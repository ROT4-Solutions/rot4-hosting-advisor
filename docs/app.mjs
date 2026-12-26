import {recommend,sample} from './model.mjs';
const $ = id => document.getElementById(id);
const form = $('form');
let report = null;
const text = (id,value) => { $(id).textContent = value; };
function clearReport() {
  report = null;
  text('tier','Your plan is ready to build.');
  text('summary','Complete the requirements to generate a personalized hosting recommendation.');
  $('report-content').hidden = true;
  $('details').hidden = true;
}
function render() {
  try {
    const inputs = Object.fromEntries(new FormData(form));
    report = {...recommend(inputs),generatedAt:new Date().toISOString()};
    text('tier',report.tier); text('summary',report.summary);
    text('total',report.storage.total.toLocaleString('en-US')+' GB');
    text('web','Web: '+report.storage.websiteStorage.toLocaleString('en-US')+' GB');
    text('mail','Email: '+report.storage.emailStorage.toLocaleString('en-US')+' GB');
    $('reasons').replaceChildren(...report.reasons.map(reason => {
      const li = document.createElement('li'); li.textContent = reason; return li;
    }));
    const rows = entries => entries.flatMap(([name,value]) => {
      const dt = document.createElement('dt'); dt.textContent = name;
      const dd = document.createElement('dd'); dd.textContent = value; return [dt,dd];
    });
    $('requirements').replaceChildren(...rows(report.requirements));
    $('profile').replaceChildren(...rows(report.profile));
    text('generated','Generated: '+report.generatedAt);
    text('limitation',report.limitations);
    $('report-content').hidden = false; $('details').hidden = false;
    text('notice','Recommendation generated.');
  } catch (error) {
    clearReport();
    text('notice',error.message);
  }
}
form.addEventListener('submit',event => {event.preventDefault();render();});
form.addEventListener('input',() => {if(report){clearReport();text('notice','Requirements changed. Generate an updated recommendation.');}});
form.addEventListener('reset',() => {clearReport();text('notice','');});
$('sample').addEventListener('click',() => {
  for (const [key,value] of Object.entries(sample)) form.elements.namedItem(key).value=String(value);
  render();
});
$('print').addEventListener('click',()=>{if(report)window.print();});
$('export').addEventListener('click',()=>{
  if(!report)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='rot4-hosting-plan.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});

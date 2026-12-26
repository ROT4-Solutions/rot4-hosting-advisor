export const VERSION = '1.0.0';
const enums = Object.freeze({
  workload: ['business','wordpress','commerce','application'],
  growth: ['25','50','100'],
  traffic: ['small','medium','large','unknown'],
  peaks: ['steady','seasonal','volatile'],
  control: ['managed','admin'],
  availability: ['standard','critical'],
  backups: ['daily','hourly'],
});
const ranges = Object.freeze({ sites:[1,100], files:[0,10000], mailboxes:[0,10000], mailboxSize:[0,1000] });
export function validate(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Enter valid requirements.');
  const result = {};
  for (const [key, allowed] of Object.entries(enums)) {
    if (!allowed.includes(raw[key])) throw new Error('Select a valid ' + key + '.');
    result[key] = raw[key];
  }
  for (const [key,[min,max]] of Object.entries(ranges)) {
    const v = raw[key];
    if (typeof v !== 'number' && typeof v !== 'string' || typeof v === 'string' && !/^\d+(?:\.\d+)?$/.test(v)) throw new Error('Enter a valid ' + key + '.');
    const n = Number(v);
    if (!Number.isFinite(n) || n < min || n > max || (['sites','mailboxes'].includes(key) && !Number.isInteger(n))) throw new Error(key + ' must be between ' + min + ' and ' + max + '.');
    result[key] = n;
  }
  if (result.mailboxes && result.mailboxSize === 0) throw new Error('Enter an average mailbox size greater than zero.');
  return result;
}
const roundUp = n => Math.max(0, Math.ceil(n * 10 - 1e-8)) / 10;
export function recommend(raw) {
  const input = validate(raw);
  const {workload,traffic,peaks,control,availability,backups,sites,files,mailboxes,mailboxSize,growth} = input;
  const websiteStorage = roundUp(files * (1 + Number(growth)/100));
  const emailStorage = roundUp(mailboxes * mailboxSize * (1 + Number(growth)/100));
  const storage = Math.round((websiteStorage + emailStorage)*10)/10;
  const reasons = [];
  let tier, summary;
  if (availability === 'critical' || peaks === 'volatile') {
    tier = 'Scalable cloud hosting';
    summary = 'Plan for resilient architecture, monitoring and controlled scaling.';
    if (availability === 'critical') reasons.push('Business-critical availability requires a documented availability and recovery design.');
    if (peaks === 'volatile') reasons.push('Unpredictable traffic favors flexible capacity and load testing.');
  } else if (control === 'admin' || workload === 'application' || traffic === 'large' || sites > 10) {
    tier = 'Virtual private server (VPS)';
    summary = 'Use isolated compute with a managed or self-managed operating model.';
    if (control === 'admin') reasons.push('Server-level access requires an environment you can administer.');
    if (workload === 'application') reasons.push('Custom applications may require runtime, service and database configuration.');
    if (traffic === 'large') reasons.push('Higher traffic warrants measured compute capacity and isolation.');
    if (sites > 10) reasons.push('A larger site portfolio benefits from isolation and resource planning.');
  } else if (workload === 'commerce' || workload === 'wordpress') {
    tier = 'Managed CMS hosting';
    summary = 'Choose a provider offering application-aware maintenance, caching and staging.';
    reasons.push(workload === 'commerce' ? 'A transactional store needs application-aware updates, backups and checkout reliability.' : 'Managed CMS operations can simplify updates, caching and staging.');
  } else {
    tier = 'Managed shared hosting';
    summary = 'Start with a simplified hosting environment and confirm resource limits.';
    reasons.push('A general business website without server administration or high-availability requirements can start with managed hosting.');
  }
  if (traffic === 'unknown') reasons.push('Traffic is unknown: collect usage data before committing to capacity.');
  if (peaks === 'seasonal') reasons.push('Seasonal peaks require capacity review and a load test before campaigns.');
  if (emailStorage > websiteStorage && mailboxes) reasons.push('Mail accounts dominate the storage estimate; consider a separate managed mail service.');
  const profile = [
    ['Workload', {business:'Business website',wordpress:'WordPress / CMS',commerce:'E-commerce',application:'Custom web application'}[workload]],
    ['Website count', String(sites)],
    ['Monthly visits', {small:'Under 10,000',medium:'10,000–100,000',large:'Over 100,000',unknown:'Unknown'}[traffic]],
    ['Traffic pattern', {steady:'Mostly steady',seasonal:'Seasonal peaks',volatile:'Unpredictable peaks'}[peaks]],
    ['Growth headroom', growth+'%'],
    ['Current live web data', files+' GB'],
    ['Mailboxes', mailboxes+' × '+mailboxSize+' GB'],
    ['Administration', control==='admin'?'Server access required':'Provider-managed'],
    ['Availability', availability==='critical'?'Business-critical':'Standard business'],
  ];
  const requirements = [
    ['Capacity', 'At least ' + storage + ' GB estimated live data, including ' + websiteStorage + ' GB web/database and ' + emailStorage + ' GB mail. Confirm quotas, logs and temporary space separately.'],
    ['Compute', 'Measure CPU, memory, database load and simultaneous traffic. Visits alone do not determine resources.'],
    ['Security', 'TLS, MFA, least privilege, supported software, patching and access logs. Review provider isolation.'],
    ['Backup & recovery', (backups === 'hourly' ? 'Target hourly recovery points where supported' : 'Target daily recovery points') + '; confirm offsite retention, restore testing and database consistency. Backup storage is excluded from the live estimate.'],
    ['Support', control === 'managed' ? 'Confirm managed OS/application scope, response times and escalation.' : 'Confirm administrative access, patch ownership and incident response.'],
    ['Email', mailboxes ? 'Confirm ' + mailboxes + ' mailbox quotas, migration, SPF, DKIM and DMARC; evaluate separate mail hosting.' : 'No hosted mailboxes requested; confirm external mail routing if needed.'],
    ['Availability', availability === 'critical' ? 'Request redundancy, failure-domain design, documented SLA and tested failover.' : 'Confirm uptime SLA, maintenance windows and recovery expectations.'],
  ];
  return {version:VERSION,input,tier,summary,reasons,profile,storage:{websiteStorage,emailStorage,total:storage},requirements,limitations:'Planning recommendation only. Not an offer, performance guarantee or verified ROT4 package. Confirm actual limits, prices, taxes, and support with the provider.'};
}
export const sample = Object.freeze({workload:'commerce',sites:2,files:18,mailboxes:12,mailboxSize:2,growth:'50',traffic:'medium',peaks:'seasonal',control:'managed',availability:'standard',backups:'daily'});

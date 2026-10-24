// Curated examples for the portfolio. No Nimbus backend or AI calls are made.
(() => {
  const root = document.querySelector('#nimbus-preview');
  if (!root) return;
  const launch = document.querySelector('#nimbus-launch');
  const close = root.querySelector('[data-close-preview]');
  let initialized = false;
  function setPreviewOpen(open) {
    root.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    launch.innerHTML = open ? 'Hide preview <span aria-hidden="true">↑</span>' : 'Explore preview <span aria-hidden="true">↗</span>';
    if (open) {
      if (!initialized) { render(); initialized = true; }
      root.focus({ preventScroll: true });
      root.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    } else {
      launch.focus({ preventScroll: true });
      launch.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }
  launch.addEventListener('click', () => setPreviewOpen(root.hidden));
  close.addEventListener('click', () => setPreviewOpen(false));
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); setPreviewOpen(false); }
  });
  const providers = {
    aws: { name: 'AWS', compute: 'Amazon ECS', gateway: 'Application Load Balancer', database: 'Amazon RDS', storage: 'Amazon S3', queue: 'Amazon SQS', warehouse: 'Amazon Redshift' },
    azure: { name: 'Azure', compute: 'Azure Container Apps', gateway: 'Azure Application Gateway', database: 'Azure Database for PostgreSQL', storage: 'Azure Blob Storage', queue: 'Azure Service Bus', warehouse: 'Azure Synapse Analytics' },
    gcp: { name: 'Google Cloud', compute: 'Cloud Run', gateway: 'Cloud Load Balancing', database: 'Cloud SQL', storage: 'Cloud Storage', queue: 'Pub/Sub', warehouse: 'BigQuery' },
  };
  const scenarios = {
    commerce: { prompt: 'Plan a cloud migration for an e-commerce platform with a containerized API, PostgreSQL, and product images.', title: 'From storefront to cloud architecture.', summary: 'Route storefront traffic to a containerized API, keep transactional data in managed PostgreSQL, and move product images to object storage.', focus: 'Validate database compatibility, plan a staged cutover, and test rollback before moving production traffic.', labels: ['Containerized API', 'Managed PostgreSQL', 'Product images'], keys: ['compute', 'database', 'storage'] },
    analytics: { prompt: 'Design a cloud analytics platform for event ingestion, a data lake, and a managed warehouse.', title: 'Turn incoming events into useful insights.', summary: 'Buffer incoming events with messaging, retain raw data in object storage, and prepare curated datasets for warehouse analysis.', focus: 'Define retention and partitioning early. Compare storage and query costs using the expected event volume.', labels: ['Event ingestion', 'Data lake', 'Analytics warehouse'], keys: ['queue', 'storage', 'warehouse'] },
    application: { prompt: 'Map a containerized application, managed PostgreSQL, and object storage across AWS, Azure, and Google Cloud.', title: 'One set of needs. Three cloud perspectives.', summary: 'Compare services by application capability, then evaluate each provider’s deployment model, database support, and operational tradeoffs.', focus: 'These are capability-level alternatives. Review feature differences, regions, and pricing before choosing a service.', labels: ['Application runtime', 'Relational database', 'Object storage'], keys: ['compute', 'database', 'storage'] },
  };
  let provider = 'aws';
  let scenario = 'commerce';
  let view = 'architecture';
  const output = root.querySelector('#nimbus-output');
  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  };
  function render() {
    const sample = scenarios[scenario];
    const cloud = providers[provider];
    root.querySelector('#nimbus-prompt').textContent = sample.prompt;
    root.querySelector('#nimbus-result-title').textContent = sample.title;
    root.querySelector('#nimbus-cloud-name').textContent = cloud.name;
    output.replaceChildren();
    if (view === 'architecture') {
      const diagram = make('div', 'nimbus-diagram');
      diagram.append(make('div', 'nimbus-entry', scenario === 'analytics' ? 'Application events' : 'Users & applications'));
      diagram.append(make('div', 'nimbus-connection', '↓'));
      if (scenario !== 'analytics') {
        diagram.append(make('div', 'nimbus-routing', cloud.gateway));
        diagram.append(make('div', 'nimbus-connection', '↓'));
      }
      const services = make('div', scenario === 'analytics' ? 'nimbus-services nimbus-data-flow' : 'nimbus-services');
      sample.keys.forEach((key, i) => {
        if (scenario === 'analytics' && i > 0) services.append(make('div', 'nimbus-connection', '↓'));
        const card = make('div', 'nimbus-service');
        card.append(make('span', 'nimbus-service-index', `0${i + 1} / ${sample.labels[i]}`), make('strong', '', cloud[key]));
        services.append(card);
      });
      diagram.append(services);
      output.append(diagram, make('p', 'nimbus-result-summary', sample.summary));
    } else if (view === 'mapping') {
      const scroll = make('div', 'nimbus-table-scroll');
      const table = make('table', 'nimbus-table');
      const caption = make('caption', '', 'Illustrative alternatives by capability; services are not identical.');
      table.append(caption);
      const head = make('thead');
      const row = make('tr');
      ['Capability', 'AWS', 'Azure', 'Google Cloud'].forEach(label => {
        const cell = make('th', '', label); cell.scope = 'col'; row.append(cell);
      });
      head.append(row); table.append(head);
      const body = make('tbody');
      sample.keys.forEach((key, i) => {
        const row = make('tr');
        const label = make('th', '', sample.labels[i]); label.scope = 'row'; row.append(label);
        Object.entries(providers).forEach(([id, data]) => row.append(make('td', id === provider ? 'selected-cloud' : '', data[key])));
        body.append(row);
      });
      table.append(body); scroll.append(table); output.append(scroll);
    } else {
      const steps = make('ol', 'nimbus-agent-steps');
      [['Researcher', 'Find relevant customer stories with hybrid vector and keyword retrieval.'], ['Solutions architect', 'Translate requirements into a provider-neutral architecture and native cloud services.'], ['Migration strategist', 'Identify dependencies, migration stages, and cutover considerations.'], ['FinOps advisor', 'Surface cost-optimization levers for the proposed services.']].forEach(([name, description]) => {
        const step = make('li'); step.append(make('strong', '', name), make('p', '', description)); steps.append(step);
      });
      output.append(steps);
    }
    root.querySelector('#nimbus-focus').textContent = sample.focus;
    root.querySelector('#nimbus-status').textContent = `${cloud.name} · ${scenario === 'commerce' ? 'E-commerce migration' : scenario === 'analytics' ? 'Event analytics' : 'Cross-cloud application'} · ${view === 'mapping' ? 'Service mapping' : view === 'agents' ? 'Agent workflow' : 'Architecture'} example selected.`;
  }
  root.querySelectorAll('[data-cloud]').forEach(button => button.addEventListener('click', () => {
    provider = button.dataset.cloud;
    root.querySelectorAll('[data-cloud]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  root.querySelectorAll('[data-scenario]').forEach(button => button.addEventListener('click', () => {
    scenario = button.dataset.scenario;
    root.querySelectorAll('[data-scenario]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  const tabs = [...root.querySelectorAll('[data-view]')];
  function selectTab(button) {
    view = button.dataset.view;
    tabs.forEach(item => { item.setAttribute('aria-selected', String(item === button)); item.tabIndex = item === button ? 0 : -1; });
    output.setAttribute('aria-labelledby', button.id);
    render();
  }
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => selectTab(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      if (event.key === 'ArrowLeft') next = tabs[(index + tabs.length - 1) % tabs.length];
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs[tabs.length - 1];
      if (next) { event.preventDefault(); selectTab(next); next.focus(); }
    });
  });
})();

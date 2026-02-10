const DISTRESS_TYPES = [
  'Cracks in RCC members',
  'Spalling of concrete',
  'Corrosion of reinforcement',
  'Honeycombing',
  'Excessive deflection',
  'Water leakage / dampness',
  'Chemical attack'
];

const COMPONENTS = ['Columns', 'Beams', 'Slabs', 'Foundations', 'Staircase'];
const OVERALL_CONDITIONS = ['Good condition', 'Minor distress', 'Moderate distress', 'Severe distress', 'Potentially hazardous'];

function bootstrapTables() {
  const distressTable = document.getElementById('distress-table');
  DISTRESS_TYPES.forEach((type, idx) => {
    distressTable.insertAdjacentHTML(
      'beforeend',
      `<tr>
        <td>${type}</td>
        ${['Minor', 'Moderate', 'Severe']
          .map(level => `<td><input type="radio" name="distress_${idx}" value="${level}" /></td>`)
          .join('')}
      </tr>`
    );
  });

  const componentTable = document.getElementById('component-table');
  COMPONENTS.forEach((name, idx) => {
    componentTable.insertAdjacentHTML(
      'beforeend',
      `<tr>
        <td>${name}</td>
        <td><input name="component_observation_${idx}" /></td>
        <td>
          <select name="component_severity_${idx}">
            <option value="">Select</option>
            <option value="Minor">Minor</option>
            <option value="Moderate">Moderate</option>
            <option value="Severe">Severe</option>
          </select>
        </td>
      </tr>`
    );
  });

  const conditionWrap = document.getElementById('overall-condition');
  OVERALL_CONDITIONS.forEach(condition => {
    conditionWrap.insertAdjacentHTML(
      'beforeend',
      `<label><input type="radio" name="overallCondition" value="${condition}" /> ${condition}</label>`
    );
  });
}

function getFormData(form) {
  const data = Object.fromEntries(new FormData(form));

  data.distress = DISTRESS_TYPES.map((type, idx) => ({
    type,
    severity: form.querySelector(`input[name="distress_${idx}"]:checked`)?.value || ''
  }));

  data.components = COMPONENTS.map((name, idx) => ({
    component: name,
    observation: data[`component_observation_${idx}`] || '',
    severity: data[`component_severity_${idx}`] || ''
  }));

  data.recommendations = Array.from(form.querySelectorAll('input[name="recommendation"]:checked')).map(el => el.value);

  return data;
}

function buildPdfReport(data) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(14);
  doc.text('Rapid Visual Inspection - Structural Assessment Report', 14, 15);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 21);

  doc.autoTable({
    startY: 26,
    head: [['Field', 'Details']],
    body: [
      ['Name & Address', data.buildingNameAddress || '-'],
      ['Year of Construction', data.yearOfConstruction || '-'],
      ['Type of Structure', data.typeOfStructure || '-'],
      ['No. of Storeys', data.numberOfStoreys || '-'],
      ['Occupancy Type', data.occupancyType || '-'],
      ['Present Usage', data.presentUsage || '-']
    ]
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    head: [['Structural System', 'Details']],
    body: [
      ['Description', data.structuralSystemDescription || '-'],
      ['Framing Type', data.framingType || '-'],
      ['Foundation', data.foundationType || '-'],
      ['Roof', data.roofType || '-'],
      ['Flooring', data.flooringType || '-'],
      ['Visible Alterations', data.visibleAlterations || '-']
    ]
  });

  doc.addPage();
  doc.text('Distress / Deterioration Survey', 14, 15);
  doc.autoTable({
    startY: 20,
    head: [['Distress Type', 'Severity']],
    body: data.distress.map(item => [item.type, item.severity || '-'])
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    head: [['Component', 'Observation', 'Severity']],
    body: data.components.map(item => [item.component, item.observation || '-', item.severity || '-'])
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    head: [['Assessment Item', 'Selection']],
    body: [
      ['Overall Structural Condition', data.overallCondition || '-'],
      ['Damage Level', data.damageLevel || '-'],
      ['Repair Action', data.damageAction || '-'],
      ['Final Recommendations', data.recommendations.join(', ') || '-'],
      ['Additional Notes', data.otherSuggestion || '-']
    ]
  });

  const fileName = `${(data.buildingNameAddress || 'assessment').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.pdf`;
  doc.save(fileName);
}

document.addEventListener('DOMContentLoaded', () => {
  bootstrapTables();

  document.getElementById('assessment-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = getFormData(form);
    buildPdfReport(data);
  });
});

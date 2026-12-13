function loadSubmissions() {
  fetch('/get-submissions')
    .then(response => response.json())
    .then(submissions => {
      const container = document.getElementById('submissions');
      container.innerHTML = submissions.map(sub => `
        <div class="submission-item">
          <div class="word-pair">
            <input type="text" value="${sub.originalWord}" onchange="updateSubmission('${sub.id}', 'originalWord', this.value)" placeholder="Original Word">
            <input type="text" value="${sub.zufrasiWord}" onchange="updateSubmission('${sub.id}', 'zufrasiWord', this.value)" placeholder="Zufrasi Word">
          </div>
          <div class="grammar-fields">
            <div class="grammar-field">
              <input type="text" value="${sub.verbForm || ''}" onchange="updateSubmission('${sub.id}', 'verbForm', this.value)" placeholder="Verb Form">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.activeVerbEng || ''}" onchange="updateSubmission('${sub.id}', 'activeVerbEng', this.value)" placeholder="Active Verb (English)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.activeVerbInd || ''}" onchange="updateSubmission('${sub.id}', 'activeVerbInd', this.value)" placeholder="Active Verb (Indonesian)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.passiveVerb || ''}" onchange="updateSubmission('${sub.id}', 'passiveVerb', this.value)" placeholder="Passive Verb">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.passiveVerbEng || ''}" onchange="updateSubmission('${sub.id}', 'passiveVerbEng', this.value)" placeholder="Passive Verb (English)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.passiveVerbInd || ''}" onchange="updateSubmission('${sub.id}', 'passiveVerbInd', this.value)" placeholder="Passive Verb (Indonesian)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.nounObject || ''}" onchange="updateSubmission('${sub.id}', 'nounObject', this.value)" placeholder="Object Noun">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.objectNounEng || ''}" onchange="updateSubmission('${sub.id}', 'objectNounEng', this.value)" placeholder="Object Noun (English)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.objectNounInd || ''}" onchange="updateSubmission('${sub.id}', 'objectNounInd', this.value)" placeholder="Object Noun (Indonesian)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.nounProcess || ''}" onchange="updateSubmission('${sub.id}', 'nounProcess', this.value)" placeholder="Process Noun">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.processNounEng || ''}" onchange="updateSubmission('${sub.id}', 'processNounEng', this.value)" placeholder="Process Noun (English)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.processNounInd || ''}" onchange="updateSubmission('${sub.id}', 'processNounInd', this.value)" placeholder="Process Noun (Indonesian)">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.pluralForm || ''}" onchange="updateSubmission('${sub.id}', 'pluralForm', this.value)" placeholder="Plural Form">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.relatedWords || ''}" onchange="updateSubmission('${sub.id}', 'relatedWords', this.value)" placeholder="Related Words">
            </div>
            <div class="grammar-field">
              <input type="text" value="${sub.usageExamples || ''}" onchange="updateSubmission('${sub.id}', 'usageExamples', this.value)" placeholder="Usage Examples">
            </div>
          </div>
          <div class="actions">
            <button onclick="approveSubmission('${sub.id}')">Approve</button>
            <button onclick="deleteSubmission('${sub.id}')">Delete</button>
          </div>
          <div class="timestamp">${new Date(sub.timestamp).toLocaleString()}</div>
        </div>
      `).join('');
    });
}

function updateSubmission(id, field, value) {
  fetch('/update-submission', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, field, value })
  });
}

function approveSubmission(id) {
  fetch('/approve-submission', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
  .then(() => loadSubmissions());
}

function deleteSubmission(id) {
  fetch('/delete-submission', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
  .then(() => loadSubmissions());
}

function exportToCSV() {
  window.location.href = '/export-submissions';
}

loadSubmissions();

function showNotification(message) {
  // Implement your custom notification system here.  For example:
  const notification = document.createElement('div');
  notification.classList.add('notification');
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => document.body.removeChild(notification), 3000); // Remove after 3 seconds
}

function goToAdmin() {
  const password = prompt("Enter admin password:");
  if (password === "zufrasi2024") {
    window.location.href = "/admin";
  } else {
    showNotification("Incorrect password");
  }
}
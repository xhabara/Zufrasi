
const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

let submissions = [];
let submissionId = 0;

// Load submissions from file if exists
try {
  const data = fs.readFileSync('submissions.json');
  const saved = JSON.parse(data);
  submissions = saved.submissions;
  submissionId = saved.submissionId;
} catch (err) {
  // File doesn't exist yet, use empty array
}

// Save submissions to file
function saveSubmissions() {
  fs.writeFileSync('submissions.json', JSON.stringify({
    submissions,
    submissionId
  }));
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/KAMUS ZUFRASI COMPREHENSIVE Dec2024.csv', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'Kamus Zugrafi V04.csv'));
});

app.get('/zugrafi3.otf', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'zugrafi3.otf'));
});

app.get('/ZUGRAFI 3.3.ttf', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'ZUGRAFI 3.3.ttf'));
});

app.post('/submit-word', (req, res) => {
  const submission = {
    id: submissionId++,
    ...req.body,
    approved: false
  };
  submissions.push(submission);
  saveSubmissions();
  res.json({ success: true });
});

app.get('/get-submissions', (req, res) => {
  res.json(submissions.filter(s => !s.approved));
});

app.post('/update-submission', (req, res) => {
  const { id, field, value } = req.body;
  const submission = submissions.find(s => s.id === parseInt(id));
  if (submission) {
    submission[field] = value;
    saveSubmissions();
  }
  res.json({ success: true });
});

app.post('/submit-word', (req, res) => {
  const submission = {
    id: submissionId++,
    ...req.body,
    approved: false,
    timestamp: Date.now()
  };
  
  submissions.push(submission);
  saveSubmissions();
  res.json({ success: true });
});

app.post('/approve-submission', (req, res) => {
  const { id } = req.body;
  const submissionIndex = submissions.findIndex(s => s.id === parseInt(id));
  if (submissionIndex !== -1) {
    const submission = submissions[submissionIndex];
    submission.approved = true;
    
    // Append to dictionary file
    const dictionaryPath = path.join(__dirname, 'public', 'Kamus Zugrafi V04.csv');
    
    // Ensure we start on a new line and use proper CSV escaping
    const newRow = [
      submission.zufrasiWord,
      submission.activeVerbEng, // Assuming English column
      submission.originalWord,  // Assuming Indonesian column
      submission.verbForm,
      '', // activeVerbEng
      '', // activeVerbInd
      submission.passiveVerb,
      '', // passiveVerbEng
      '', // passiveVerbInd
      submission.nounObject,
      '', // objectNounEng
      '', // objectNounInd
      submission.nounProcess,
      '', // processNounEng
      '', // processNounInd
      submission.pluralForm,
      '', // relatedWords index 16?
      '', // index 17
      submission.relatedWords,
      submission.usageExamples
    ].map(field => {
      const escaped = (field || '').toString().replace(/"/g, '""');
      return `"${escaped}"`;
    }).join(',');

    try {
      // Check if file ends with newline
      const content = fs.readFileSync(dictionaryPath, 'utf8');
      const suffix = content.endsWith('\n') ? '' : '\n';
      fs.appendFileSync(dictionaryPath, suffix + newRow);
      console.log(`Added "${submission.zufrasiWord}" to dictionary.`);
      
      // Remove from submissions list after successful addition to dictionary
      submissions.splice(submissionIndex, 1);
      saveSubmissions();
    } catch (err) {
      console.error('Error updating dictionary file:', err);
    }
  }
  res.json({ success: true });
});

app.post('/delete-submission', (req, res) => {
  const { id } = req.body;
  submissions = submissions.filter(s => s.id !== parseInt(id));
  res.json({ success: true });
});

app.get('/export-submissions', (req, res) => {
  const headers = [
    'Original Word',
    'Zufrasi Word',
    'Verb Form',
    'Active Verb (English)',
    'Active Verb (Indonesian)',
    'Passive Verb',
    'Passive Verb (English)',
    'Passive Verb (Indonesian)',
    'Object Noun',
    'Object Noun (English)',
    'Object Noun (Indonesian)',
    'Process Noun',
    'Process Noun (English)',
    'Process Noun (Indonesian)',
    'Plural Form',
    'Related Words',
    'Usage Examples',
    'Status',
    'Timestamp'
  ].join(',');

  const csv = [headers].concat(submissions
    .filter(s => s.approved)
    .map(s => [
      s.originalWord,
      s.zufrasiWord,
      s.verbForm,
      s.activeVerbEng,
      s.activeVerbInd,
      s.passiveVerb,
      s.passiveVerbEng,
      s.passiveVerbInd,
      s.nounObject,
      s.objectNounEng,
      s.objectNounInd,
      s.nounProcess,
      s.processNounEng,
      s.processNounInd,
      s.pluralForm,
      s.relatedWords,
      s.usageExamples,
      s.approved ? 'Approved' : 'Pending',
      new Date(s.timestamp).toISOString()
    ].map(field => `"${(field || '').replace(/"/g, '""')}"`).join(','))
  ).join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=submissions.csv');
  res.send(csv);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is listening on port ${port}`);
});

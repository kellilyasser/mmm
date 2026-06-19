const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const submissionsFile = path.join(__dirname, 'submissions.json');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname)));

function loadSubmissions() {
  try {
    const data = fs.readFileSync(submissionsFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function saveSubmissions(submissions) {
  fs.writeFileSync(submissionsFile, JSON.stringify(submissions, null, 2), 'utf8');
}

app.post('/submit', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).send('Name, email, and message are required.');
  }

  const submissions = loadSubmissions();
  submissions.unshift({
    id: Date.now(),
    name,
    email,
    subject: subject || 'General inquiry',
    message,
    submittedAt: new Date().toISOString()
  });
  saveSubmissions(submissions);

  return res.redirect('/thank-you');
});

app.get('/admin', (req, res) => {
  const submissions = loadSubmissions();
  const rows = submissions.map(item => `
      <tr>
        <td>${item.name}</td>
        <td>${item.email}</td>
        <td>${item.subject}</td>
        <td>${item.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
        <td>${new Date(item.submittedAt).toLocaleString()}</td>
      </tr>
    `).join('');

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Packergy Admin Dashboard</title>
      <link rel="stylesheet" href="style.css" />
      <style>
        body { padding: 40px; background: #050607; color: #f4f7f8; }
        .admin-shell { max-width: 1200px; margin: 0 auto; }
        .admin-shell h1 { margin-bottom: 18px; font-size: clamp(2.4rem, 3vw, 3.4rem); }
        .admin-shell p { color: #9aa5af; margin-bottom: 32px; }
        .admin-table { width: 100%; border-collapse: collapse; background: rgba(8, 10, 13, 0.94); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; overflow: hidden; }
        .admin-table th, .admin-table td { padding: 20px 18px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .admin-table th { background: rgba(51,255,141,0.08); color: var(--accent); }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-empty { padding: 40px 24px; color: var(--muted); }
        .admin-back { margin-top: 24px; display: inline-flex; color: var(--accent); }
      </style>
    </head>
    <body>
      <div class="admin-shell">
        <h1>Packergy Form Submissions</h1>
        <p>This admin dashboard displays the latest contact requests submitted through the Packergy site.</p>
        ${submissions.length === 0 ? '<div class="admin-empty">No submissions have been received yet.</div>' : `
          <table class="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        `}
        <a class="admin-back" href="/">← Back to Packergy landing page</a>
      </div>
    </body>
    </html>
  `);
});

app.get('/thank-you', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Thank you — Packergy</title>
      <link rel="stylesheet" href="style.css" />
      <style>
        body { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #050607; color: #f4f7f8; }
        .thank-you-shell { max-width: 760px; padding: 40px; text-align: center; background: rgba(8, 10, 13, 0.92); border: 1px solid rgba(255,255,255,0.08); border-radius: 28px; }
        .thank-you-shell h1 { margin-bottom: 18px; font-size: clamp(2rem, 4vw, 3rem); }
        .thank-you-shell p { color: #9aa5af; margin-bottom: 28px; line-height: 1.8; }
        .thank-you-shell a { display: inline-block; padding: 14px 24px; border-radius: 999px; background: linear-gradient(135deg, rgba(51,255,141,0.95), rgba(16,228,158,0.95)); color: #050607; font-weight: 700; }
      </style>
    </head>
    <body>
      <main class="thank-you-shell">
        <h1>Thank you for contacting Packergy</h1>
        <p>Your message has been submitted successfully. Our team will review your request and respond as soon as possible.</p>
        <a href="/">Return to homepage</a>
      </main>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Packergy server running on http://localhost:${PORT}`);
});

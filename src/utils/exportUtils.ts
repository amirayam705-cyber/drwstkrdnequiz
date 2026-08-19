import { Quiz, QuizSubmission } from '../types';

/**
 * Download CSV file for Excel with UTF-8 BOM so Kurdish characters display properly
 */
export function exportSubmissionsToCSV(quiz: Quiz, submissions: QuizSubmission[]) {
  const headers = ['ڕیزبەندی', 'ناوی خوێندکار/بەشداربوو', 'پۆل / گرووپ', 'ژمارەی مۆبایل', 'نمرە', 'کۆی نمرە', 'ڕێژەی لەسەدا', 'دۆخ', 'ماوەی خایەندراو (چرکە)', 'بەروار'];
  
  const sorted = [...submissions].sort((a, b) => b.score - a.score);

  const rows = sorted.map((sub, index) => [
    index + 1,
    `"${sub.participantName.replace(/"/g, '""')}"`,
    `"${(sub.participantGroup || '-').replace(/"/g, '""')}"`,
    `"${(sub.participantPhone || '-').replace(/"/g, '""')}"`,
    sub.score,
    sub.totalPossiblePoints,
    `${sub.percentage}%`,
    sub.isPassed ? 'دەرچووە (Passed)' : 'کەوتووە (Failed)',
    `${Math.floor(sub.timeSpentSeconds / 60)} خولەک و ${sub.timeSpentSeconds % 60} چرکە`,
    `"${new Date(sub.submittedAt).toLocaleString('ku')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ڕاپۆرتی_نمرەکان_${quiz.title.replace(/\s+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Print & Save as Official PDF
 * Creates a clean, styled print frame that saves as a high resolution PDF with Kurdish fonts and colors
 */
export function printOfficialPdfReport(quiz: Quiz, submissions: QuizSubmission[]) {
  const sorted = [...submissions].sort((a, b) => b.score - a.score);
  const total = sorted.length;
  const passedCount = sorted.filter(s => s.isPassed).length;
  const passRate = total > 0 ? Math.round((passedCount / total) * 100) : 0;
  const avgScore = total > 0 ? (sorted.reduce((acc, curr) => acc + curr.score, 0) / total).toFixed(1) : 0;
  const topScore = total > 0 ? Math.max(...sorted.map(s => s.score)) : 0;

  const html = `
    <!DOCTYPE html>
    <html lang="ku" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>ڕاپۆرتی فەرمیی نمرەکان - ${quiz.title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700;800;900&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Vazirmatn', -apple-system, sans-serif;
          background: #ffffff;
          color: #1c1917;
          padding: 32px;
          line-height: 1.5;
        }
        .header-card {
          border-bottom: 2px solid #059669;
          padding-bottom: 20px;
          margin-bottom: 24px;
        }
        .app-badge {
          display: inline-block;
          background: #ecfdf5;
          color: #059669;
          font-weight: 700;
          font-size: 12px;
          padding: 4px 12px;
          border-radius: 9999px;
          margin-bottom: 8px;
          border: 1px solid #a7f3d0;
        }
        h1 {
          font-size: 24px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 6px;
        }
        .sub-desc {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 12px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .stat-box {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 12px;
          text-align: center;
        }
        .stat-val {
          font-size: 20px;
          font-weight: 800;
          color: #059669;
        }
        .stat-label {
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          font-size: 12px;
        }
        th {
          background: #f1f5f9;
          color: #334155;
          text-align: right;
          padding: 10px 12px;
          font-weight: 700;
          border-bottom: 2px solid #cbd5e1;
        }
        td {
          padding: 10px 12px;
          border-bottom: 1px solid #e2e8f0;
          color: #1e293b;
        }
        tr:nth-child(even) {
          background: #f8fafc;
        }
        .badge-passed {
          background: #dcfce7;
          color: #166534;
          padding: 2px 8px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 11px;
        }
        .badge-failed {
          background: #fee2e2;
          color: #991b1b;
          padding: 2px 8px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 11px;
        }
        .footer {
          margin-top: 32px;
          padding-top: 16px;
          border-top: 1px dashed #cbd5e1;
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #94a3b8;
        }
        @media print {
          body { padding: 16px; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header-card">
        <div class="app-badge">دروستکردنی کویز • ڕاپۆرتی فەرمی تاقیکردنەوە</div>
        <h1>${quiz.title}</h1>
        <p class="sub-desc">پۆلێن: ${quiz.category} | نمرەی گشتی: ${quiz.totalPoints} | نمرەی دەرچوون: ${quiz.settings.passingScorePercent}%</p>
        <p class="sub-desc" style="margin:0;">بەرواری دەرهێنان: ${new Date().toLocaleDateString('ku')} - ${new Date().toLocaleTimeString()}</p>
      </div>

      <div class="stats-grid">
        <div class="stat-box">
          <div class="stat-val">${total}</div>
          <div class="stat-label">کۆی بەشداربووان</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${avgScore} / ${quiz.totalPoints}</div>
          <div class="stat-label">تێکڕای نمرە</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${passRate}%</div>
          <div class="stat-label">ڕێژەی دەرچوون</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${topScore} / ${quiz.totalPoints}</div>
          <div class="stat-label">بەرزترین نمرە</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 50px;">ڕیزبەندی</th>
            <th>ناوی تەواوی خوێندکار</th>
            <th>پۆل / گرووپ</th>
            <th>ژمارەی مۆبایل</th>
            <th>نمرە</th>
            <th>ڕێژە</th>
            <th>دۆخ</th>
            <th>ماوەی خایەندراو</th>
          </tr>
        </thead>
        <tbody>
          ${sorted.map((s, idx) => `
            <tr>
              <td style="font-weight: 800; text-align: center;">${idx + 1}</td>
              <td style="font-weight: 700; color: #0f172a;">${s.participantName}</td>
              <td>${s.participantGroup || '-'}</td>
              <td>${s.participantPhone || '-'}</td>
              <td style="font-weight: 800; color: #059669;">${s.score} / ${s.totalPossiblePoints}</td>
              <td style="font-weight: 700;">${s.percentage}%</td>
              <td>
                <span class="${s.isPassed ? 'badge-passed' : 'badge-failed'}">
                  ${s.isPassed ? 'دەرچووە' : 'کەوتووە'}
                </span>
              </td>
              <td>${Math.floor(s.timeSpentSeconds / 60)} خولەک و ${s.timeSpentSeconds % 60} چرکە</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="footer">
        <div>پلاتفۆرمی دروستکردنی کویز</div>
        <div>واژۆی بەڕێوەبەر / مامۆستای بابەت: .......................................</div>
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  let printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  } else {
    // Fallback using hidden iframe for iframe sandboxes
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      iframe.contentWindow?.focus();
      setTimeout(() => {
        iframe.contentWindow?.print();
        setTimeout(() => document.body.removeChild(iframe), 1000);
      }, 500);
    }
  }
}

import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs-extra';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class PDFService {
    constructor() {
        this.browser = null;
    }

    async getBrowser() {
        if (!this.browser) {
            // Try common Chrome installation paths
            const chromePaths = [
                'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
                'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
                '/usr/bin/google-chrome',
                '/usr/bin/chromium-browser',
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
            ];

            let executablePath = null;
            for (const p of chromePaths) {
                if (fs.existsSync(p)) {
                    executablePath = p;
                    break;
                }
            }

            if (!executablePath) {
                throw new Error('Chrome not found. Please install Google Chrome or set CHROME_PATH environment variable.');
            }

            this.browser = await puppeteer.launch({
                executablePath,
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
        }
        return this.browser;
    }

    async generateReportCard(reportCardData, schoolProfile, outputPath) {
        const browser = await this.getBrowser();
        const page = await browser.newPage();

        const html = this.generateReportCardHTML(reportCardData, schoolProfile);

        await page.setContent(html, { waitUntil: 'networkidle0' });

        await page.pdf({
            path: outputPath,
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20mm',
                right: '15mm',
                bottom: '20mm',
                left: '15mm'
            }
        });

        return outputPath;
    }

    generateReportCardHTML(data, school) {
        const { student, marks, attendance, average, position, totalStudents } = data;

        const marksRows = marks.map(m => `
            <tr>
                <td>${m.subject_name || 'N/A'}</td>
                <td>${m.assessment_title || 'N/A'}</td>
                <td class="text-center">${m.total_marks}</td>
                <td class="text-center">${m.marks}</td>
                <td class="text-center">${m.percentage}%</td>
                <td class="text-center">${m.grade || 'N/A'}</td>
            </tr>
        `).join('');

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                body {
                    font-family: 'Arial', sans-serif;
                    font-size: 12px;
                    color: #333;
                    line-height: 1.5;
                }
                .report-card {
                    max-width: 100%;
                    padding: 20px;
                }
                .header {
                    text-align: center;
                    border-bottom: 3px solid ${school?.primary_color || '#1e3a8a'};
                    padding-bottom: 15px;
                    margin-bottom: 20px;
                }
                .school-name {
                    font-size: 24px;
                    font-weight: bold;
                    color: ${school?.primary_color || '#1e3a8a'};
                    margin-bottom: 5px;
                }
                .school-motto {
                    font-style: italic;
                    color: #666;
                    margin-bottom: 10px;
                }
                .school-info {
                    font-size: 10px;
                    color: #666;
                }
                .report-title {
                    text-align: center;
                    font-size: 18px;
                    font-weight: bold;
                    margin: 20px 0;
                    color: ${school?.primary_color || '#1e3a8a'};
                }
                .student-info {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                    margin-bottom: 20px;
                    padding: 15px;
                    background: #f8fafc;
                    border-radius: 8px;
                }
                .info-item {
                    display: flex;
                    gap: 10px;
                }
                .info-label {
                    font-weight: bold;
                    min-width: 120px;
                }
                .summary-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 15px;
                    margin-bottom: 20px;
                }
                .summary-card {
                    text-align: center;
                    padding: 15px;
                    background: #f1f5f9;
                    border-radius: 8px;
                }
                .summary-value {
                    font-size: 24px;
                    font-weight: bold;
                    color: ${school?.primary_color || '#1e3a8a'};
                }
                .summary-label {
                    font-size: 10px;
                    color: #666;
                    text-transform: uppercase;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                }
                th, td {
                    border: 1px solid #e2e8f0;
                    padding: 8px;
                    text-align: left;
                }
                th {
                    background: ${school?.primary_color || '#1e3a8a'};
                    color: white;
                    font-weight: bold;
                }
                tr:nth-child(even) {
                    background: #f8fafc;
                }
                .text-center {
                    text-align: center;
                }
                .comments {
                    margin-top: 20px;
                    padding: 15px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                }
                .comments h3 {
                    margin-bottom: 10px;
                    color: ${school?.primary_color || '#1e3a8a'};
                }
                .comments p {
                    margin-bottom: 10px;
                    min-height: 30px;
                    border-bottom: 1px solid #e2e8f0;
                    padding-bottom: 5px;
                }
                .signatures {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 40px;
                    margin-top: 40px;
                }
                .signature-box {
                    text-align: center;
                }
                .signature-line {
                    border-top: 1px solid #333;
                    margin-top: 40px;
                    padding-top: 5px;
                }
                .footer {
                    text-align: center;
                    margin-top: 30px;
                    font-size: 10px;
                    color: #666;
                    border-top: 1px solid #e2e8f0;
                    padding-top: 10px;
                }
                @media print {
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                }
            </style>
        </head>
        <body>
            <div class="report-card">
                <div class="header">
                    ${school?.logo_url ? `<img src="${school.logo_url}" alt="School Logo" style="max-height: 80px; margin-bottom: 10px;">` : ''}
                    <div class="school-name">${school?.name || 'School Name'}</div>
                    <div class="school-motto">${school?.motto || 'Motto'}</div>
                    <div class="school-info">
                        ${school?.address ? `📍 ${school.address}` : ''} 
                        ${school?.phone ? ` | 📞 ${school.phone}` : ''}
                        ${school?.email ? ` | ✉️ ${school.email}` : ''}
                    </div>
                </div>

                <div class="report-title">STUDENT REPORT CARD</div>

                <div class="student-info">
                    <div class="info-item">
                        <span class="info-label">Student Name:</span>
                        <span>${student.first_name} ${student.last_name}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Admission No:</span>
                        <span>${student.admission_no}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Class:</span>
                        <span>${student.class_name || 'N/A'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Trade:</span>
                        <span>${student.trade_name || 'N/A'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Term:</span>
                        <span>${data.term_name || 'N/A'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Academic Year:</span>
                        <span>${data.academic_year || 'N/A'}</span>
                    </div>
                </div>

                <div class="summary-grid">
                    <div class="summary-card">
                        <div class="summary-value">${average}%</div>
                        <div class="summary-label">Average Score</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-value">${attendance.percentage}%</div>
                        <div class="summary-label">Attendance</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-value">${position || 'N/A'}</div>
                        <div class="summary-label">Class Position (out of ${totalStudents})</div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Assessment</th>
                            <th class="text-center">Total Marks</th>
                            <th class="text-center">Marks Obtained</th>
                            <th class="text-center">Percentage</th>
                            <th class="text-center">Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${marksRows}
                    </tbody>
                </table>

                <div class="comments">
                    <h3>Remarks</h3>
                    <p><strong>Class Teacher:</strong> ${data.teacher_comment || '_________________________________'}</p>
                    <p><strong>Head Teacher:</strong> ${data.head_teacher_comment || '_________________________________'}</p>
                </div>

                <div class="signatures">
                    <div class="signature-box">
                        <div class="signature-line">Class Teacher's Signature</div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-line">Head Teacher's Signature & Stamp</div>
                    </div>
                </div>

                <div class="footer">
                    <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <p>${school?.name || 'School Name'} - Student Records and Academic Management System</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}

export default new PDFService();
import pool from '../config/db.js';
import logger from '../config/logger.js';

// ============================================================
// GET ALL MARKS
// ============================================================
export const getAll = async (req, res) => {
  try {
    let query = `
      SELECT m.*, s.first_name, s.last_name, s.admission_no,
             a.title as assessment_title, a.total_marks
      FROM marks m
      LEFT JOIN students s ON m.student_id = s.id
      LEFT JOIN assessments a ON m.assessment_id = a.id
    `;
    const conditions = [];
    const values = [];
    let index = 1;

    if (req.query.assessment_id) {
      conditions.push(`m.assessment_id = $${index++}`);
      values.push(req.query.assessment_id);
    }
    if (req.query.student_id) {
      conditions.push(`m.student_id = $${index++}`);
      values.push(req.query.student_id);
    }
    if (req.query.trade_id) {
      conditions.push(`m.trade_id = $${index++}`);
      values.push(req.query.trade_id);
    }
    if (req.query.status) {
      conditions.push(`m.status = $${index++}`);
      values.push(req.query.status);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY s.last_name`;

    const { rows } = await pool.query(query, values);
    res.json({ data: rows });
  } catch (error) {
    logger.error('Failed to fetch marks:', error);
    res.status(500).json({ error: 'Failed to fetch marks' });
  }
};

// ============================================================
// ENTER MARKS (bulk upsert) — Teacher can only edit draft or rejected marks
// ============================================================
export const enterMarks = async (req, res) => {
  const client = await pool.connect();
  try {
    const { marks } = req.body;
    let count = 0;

    await client.query('BEGIN');

    for (const mark of marks) {
      const { student_id, assessment_id, marks: markValue, trade_id, teacher_id } = mark;

      // Check if existing mark is submitted (cannot edit)
      const existing = await client.query(
        'SELECT status FROM marks WHERE assessment_id = $1 AND student_id = $2',
        [assessment_id, student_id]
      );

      // Skip submitted or verified marks - cannot edit
      if (existing.rows.length > 0 && (existing.rows[0].status === 'submitted' || existing.rows[0].status === 'verified')) {
        continue;
      }

      const { rowCount } = await client.query(
        `INSERT INTO marks (student_id, assessment_id, marks, trade_id, teacher_id, status, submitted_by, submitted_at)
         VALUES ($1, $2, $3, $4, $5, 'draft', $6, NOW())
         ON CONFLICT (assessment_id, student_id)
         DO UPDATE SET marks = EXCLUDED.marks, trade_id = EXCLUDED.trade_id, teacher_id = EXCLUDED.teacher_id,
                      status = 'draft', submitted_by = $6, submitted_at = NOW()`,
        [student_id, assessment_id, markValue, trade_id, teacher_id, req.user?.id || null]
      );
      count += rowCount;
    }

    await client.query('COMMIT');
    res.status(201).json({ data: { count }, message: 'Marks entered successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Failed to enter marks:', error);
    res.status(500).json({ error: 'Failed to enter marks' });
  } finally {
    client.release();
  }
};

// ============================================================
// GET MARKS BY ASSESSMENT
// ============================================================
export const getMarksByAssessment = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT m.*, s.first_name, s.last_name, s.admission_no
       FROM marks m
       LEFT JOIN students s ON m.student_id = s.id
       WHERE m.assessment_id = $1
       ORDER BY s.last_name`,
      [req.params.id]
    );
    res.json({ data: rows });
  } catch (error) {
    logger.error('Failed to fetch marks by assessment:', error);
    res.status(500).json({ error: 'Failed to fetch marks by assessment' });
  }
};

// ============================================================
// GET STUDENT MARKS
// ============================================================
export const getStudentMarks = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT m.*, a.title as assessment_title, a.total_marks, sub.name as subject_name
       FROM marks m
       LEFT JOIN assessments a ON m.assessment_id = a.id
       LEFT JOIN subjects sub ON a.subject_id = sub.id
       WHERE m.student_id = $1
       ORDER BY sub.name, a.title`,
      [req.params.id]
    );
    res.json({ data: rows });
  } catch (error) {
    logger.error('Failed to fetch student marks:', error);
    res.status(500).json({ error: 'Failed to fetch student marks' });
  }
};

// ============================================================
// MARKS WORKFLOW — SUBMIT (Teacher)
// ============================================================
export const submitMarks = async (req, res) => {
  const { assessment_id } = req.body;
  if (!assessment_id) return res.status(400).json({ error: 'assessment_id is required' });

  try {
    // Get all draft marks for this assessment
    const { rows: marks } = await pool.query(
      'SELECT id, status FROM marks WHERE assessment_id = $1',
      [assessment_id]
    );

    const draftMarks = marks.filter(m => m.status === 'draft');
    if (draftMarks.length === 0) {
      return res.status(400).json({ error: 'No draft marks found for this assessment' });
    }

    // Update all draft marks to submitted
    await pool.query(
      `UPDATE marks SET status = 'submitted', submitted_by = $1, submitted_at = NOW()
       WHERE assessment_id = $2 AND status = 'draft'`,
      [req.user.id, assessment_id]
    );

    res.json({ message: `${draftMarks.length} marks submitted for verification` });
  } catch (error) {
    logger.error('Failed to submit marks:', error);
    res.status(500).json({ error: 'Failed to submit marks' });
  }
};

// ============================================================
// MARKS WORKFLOW — VERIFY (Admin)
// ============================================================
export const verifyMarks = async (req, res) => {
  const { assessment_id } = req.body;
  if (!assessment_id) return res.status(400).json({ error: 'assessment_id is required' });

  try {
    const { rows: marks } = await pool.query(
      'SELECT id, status FROM marks WHERE assessment_id = $1',
      [assessment_id]
    );

    const submittedMarks = marks.filter(m => m.status === 'submitted');
    if (submittedMarks.length === 0) {
      return res.status(400).json({ error: 'No submitted marks found for this assessment' });
    }

    // Update all submitted marks to verified
    await pool.query(
      `UPDATE marks SET status = 'verified', verified_by = $1, verified_at = NOW()
       WHERE assessment_id = $2 AND status = 'submitted'`,
      [req.user.id, assessment_id]
    );

    res.json({ message: `${submittedMarks.length} marks verified successfully` });
  } catch (error) {
    logger.error('Failed to verify marks:', error);
    res.status(500).json({ error: 'Failed to verify marks' });
  }
};

// ============================================================
// MARKS WORKFLOW — REJECT (Admin) — sends back to teacher
// ============================================================
export const rejectMarks = async (req, res) => {
  const { assessment_id, reason } = req.body;
  if (!assessment_id) return res.status(400).json({ error: 'assessment_id is required' });

  try {
    const { rows: marks } = await pool.query(
      'SELECT id, status FROM marks WHERE assessment_id = $1',
      [assessment_id]
    );

    const submittedMarks = marks.filter(m => m.status === 'submitted');
    if (submittedMarks.length === 0) {
      return res.status(400).json({ error: 'No submitted marks found for this assessment' });
    }

    // Update all submitted marks to rejected status
    await pool.query(
      `UPDATE marks SET status = 'rejected', rejection_reason = $1, rejected_by = $2, rejected_at = NOW()
       WHERE assessment_id = $3 AND status = 'submitted'`,
      [reason || 'Rejected by admin', req.user.id, assessment_id]
    );

    res.json({ message: `${submittedMarks.length} marks rejected and sent back to teacher` });
  } catch (error) {
    logger.error('Failed to reject marks:', error);
    res.status(500).json({ error: 'Failed to reject marks' });
  }
};

// ============================================================
// MARKS WORKFLOW — EDIT REJECTED MARKS (Teacher)
// When teacher edits rejected marks, status changes to 'draft'
// ============================================================
export const editRejectedMarks = async (req, res) => {
  const { assessment_id, student_id, marks: markValue } = req.body;
  if (!assessment_id || !student_id) return res.status(400).json({ error: 'assessment_id and student_id are required' });

  try {
    // Check if mark is rejected
    const existing = await pool.query(
      'SELECT status FROM marks WHERE assessment_id = $1 AND student_id = $2',
      [assessment_id, student_id]
    );

    if (existing.rows.length === 0 || existing.rows[0].status !== 'rejected') {
      return res.status(400).json({ error: 'Mark is not rejected' });
    }

    // Update mark status to draft
    await pool.query(
      `UPDATE marks SET marks = $1, status = 'draft', rejection_reason = NULL, rejected_by = NULL, rejected_at = NULL
       WHERE assessment_id = $2 AND student_id = $3`,
      [markValue, assessment_id, student_id]
    );

    res.json({ message: 'Mark updated and ready for resubmission' });
  } catch (error) {
    logger.error('Failed to edit rejected marks:', error);
    res.status(500).json({ error: 'Failed to edit rejected marks' });
  }
};

// ============================================================
// MARKS WORKFLOW — GET STATUS for an assessment
// ============================================================
export const getWorkflowStatus = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT status, COUNT(*) as count
       FROM marks WHERE assessment_id = $1
       GROUP BY status`,
      [req.params.assessmentId]
    );

    const workflow = {
      draft: 0, submitted: 0, verified: 0, rejected: 0
    };

    rows.forEach(r => { workflow[r.status] = parseInt(r.count); });

    const total = Object.values(workflow).reduce((a, b) => a + b, 0);
    const currentStep = workflow.submitted > 0 ? 'submitted' : workflow.rejected > 0 ? 'rejected' : 'draft';

    res.json({ data: { workflow, total, currentStep } });
  } catch (error) {
    logger.error('Failed to get workflow status:', error);
    res.status(500).json({ error: 'Failed to get workflow status' });
  }
};

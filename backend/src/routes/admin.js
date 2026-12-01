const fs = require('fs');
const path = require('path');
const express = require('express');
const { pool } = require('../config/db');
const { requireAdmin, verifyCsrf } = require('../middleware/auth');
const { getUploadDir } = require('../middleware/upload');
const {
  validateJobPayload,
  isValidApplicationStatus,
} = require('../utils/validators');
const { JOB_STATUSES } = require('../config/constants');

const router = express.Router();

// Protect all admin routes with JWT cookie auth and CSRF protection
router.use(requireAdmin);
router.use(verifyCsrf);

async function generateNextJobCode() {
  const [rows] = await pool.execute(
    `SELECT job_code FROM jobs WHERE job_code LIKE 'HC-%' ORDER BY id DESC LIMIT 1`
  );
  if (rows.length === 0) return 'HC-1001';
  const match = String(rows[0].job_code).match(/HC-(\d+)/);
  const nextNum = match ? parseInt(match[1], 10) + 1 : 1001 + Math.floor(Math.random() * 900);
  return `HC-${nextNum}`;
}

// Dashboard statistics + recent applications
router.get('/stats', async (req, res) => {
  try {
    const [[jobStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS totalJobs,
        SUM(CASE WHEN status = 'published' AND (expiration_date IS NULL OR expiration_date >= CURDATE()) THEN 1 ELSE 0 END) AS activeJobs,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closedJobs,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draftJobs
      FROM jobs
    `);

    const [[appStats]] = await pool.execute(
      'SELECT COUNT(*) AS totalApplications FROM applications'
    );

    const [[talentStats]] = await pool.execute(
      'SELECT COUNT(*) AS talentPoolCount FROM talent_pool'
    );

    const [recentApplications] = await pool.execute(`
      SELECT
        a.id, a.first_name, a.last_name, a.email, a.designation,
        a.status, a.created_at, j.title AS job_title, j.job_code
      FROM applications a
      INNER JOIN jobs j ON j.id = a.job_id
      ORDER BY a.created_at DESC
      LIMIT 6
    `);

    return res.json({
      stats: {
        totalJobs: Number(jobStats.totalJobs || 0),
        activeJobs: Number(jobStats.activeJobs || 0),
        closedJobs: Number(jobStats.closedJobs || 0),
        draftJobs: Number(jobStats.draftJobs || 0),
        totalApplications: Number(appStats.totalApplications || 0),
        talentPoolCount: Number(talentStats.talentPoolCount || 0),
      },
      recentApplications,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard statistics.' });
  }
});

// Generate next job code preview for Add New Job form
router.get('/jobs/next-code', async (req, res) => {
  try {
    const jobCode = await generateNextJobCode();
    return res.json({ job_code: jobCode });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate job code.' });
  }
});

// List all jobs for admin
router.get('/jobs', async (req, res) => {
  try {
    const { q = '', status = '' } = req.query;
    const conditions = ['1=1'];
    const params = [];

    if (q.trim()) {
      const like = `%${q.trim()}%`;
      conditions.push('(j.title LIKE ? OR j.job_code LIKE ? OR j.specialty LIKE ? OR j.city LIKE ? OR j.state LIKE ?)');
      params.push(like, like, like, like, like);
    }

    if (status && JOB_STATUSES.includes(status)) {
      conditions.push('j.status = ?');
      params.push(status);
    }

    const [jobs] = await pool.execute(
      `SELECT
        j.*,
        COUNT(a.id) AS application_count
      FROM jobs j
      LEFT JOIN applications a ON a.job_id = j.id
      WHERE ${conditions.join(' AND ')}
      GROUP BY j.id
      ORDER BY j.created_at DESC, j.id DESC`,
      params
    );

    return res.json({ jobs });
  } catch (err) {
    console.error('Admin list jobs error:', err);
    return res.status(500).json({ error: 'Failed to load jobs.' });
  }
});

// Create job
router.post('/jobs', async (req, res) => {
  try {
    const { errors, data } = validateJobPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    const jobCode = data.job_code || (await generateNextJobCode());
    const publishedAt = data.status === 'published' ? new Date() : null;

    const [result] = await pool.execute(
      `INSERT INTO jobs (
        job_code, title, job_type, staff_type, specialty, city, state,
        pay_min, pay_max, pay_frequency, shift, contract_duration, hours_per_week,
        description, requirements, benefits, expiration_date, status, published_at, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        jobCode,
        data.title,
        data.job_type,
        data.staff_type,
        data.specialty,
        data.city,
        data.state,
        data.pay_min,
        data.pay_max,
        data.pay_frequency,
        data.shift,
        data.contract_duration,
        data.hours_per_week,
        data.description,
        data.requirements,
        data.benefits,
        data.expiration_date,
        data.status,
        publishedAt,
        req.admin.id,
      ]
    );

    const [created] = await pool.execute('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
    return res.status(201).json({ job: created[0] });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A job with this Job ID already exists.' });
    }
    console.error('Admin create job error:', err);
    return res.status(500).json({ error: 'Failed to create job.' });
  }
});

// Update job
router.put('/jobs/:id', async (req, res) => {
  try {
    const jobId = Number(req.params.id);
    const { errors, data } = validateJobPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    const [existingRows] = await pool.execute('SELECT * FROM jobs WHERE id = ?', [jobId]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    const existing = existingRows[0];
    const publishedAt =
      data.status === 'published'
        ? existing.published_at || new Date()
        : existing.published_at;

    await pool.execute(
      `UPDATE jobs SET
        title = ?, job_type = ?, staff_type = ?, specialty = ?, city = ?, state = ?,
        pay_min = ?, pay_max = ?, pay_frequency = ?, shift = ?, contract_duration = ?,
        hours_per_week = ?, description = ?, requirements = ?, benefits = ?,
        expiration_date = ?, status = ?, published_at = ?
      WHERE id = ?`,
      [
        data.title,
        data.job_type,
        data.staff_type,
        data.specialty,
        data.city,
        data.state,
        data.pay_min,
        data.pay_max,
        data.pay_frequency,
        data.shift,
        data.contract_duration,
        data.hours_per_week,
        data.description,
        data.requirements,
        data.benefits,
        data.expiration_date,
        data.status,
        publishedAt,
        jobId,
      ]
    );

    const [updated] = await pool.execute('SELECT * FROM jobs WHERE id = ?', [jobId]);
    return res.json({ job: updated[0] });
  } catch (err) {
    console.error('Admin update job error:', err);
    return res.status(500).json({ error: 'Failed to update job.' });
  }
});

// Quick status update (publish / draft / close / reopen)
router.patch('/jobs/:id/status', async (req, res) => {
  try {
    const jobId = Number(req.params.id);
    const status = String(req.body.status || '').toLowerCase();

    if (!JOB_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid job status.' });
    }

    const [existingRows] = await pool.execute('SELECT id, published_at FROM jobs WHERE id = ?', [
      jobId,
    ]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    const publishedAt =
      status === 'published' ? existingRows[0].published_at || new Date() : existingRows[0].published_at;

    await pool.execute('UPDATE jobs SET status = ?, published_at = ? WHERE id = ?', [
      status,
      publishedAt,
      jobId,
    ]);

    return res.json({ id: jobId, status });
  } catch (err) {
    console.error('Admin status update error:', err);
    return res.status(500).json({ error: 'Failed to update job status.' });
  }
});

// Delete job
router.delete('/jobs/:id', async (req, res) => {
  try {
    const jobId = Number(req.params.id);
    const [result] = await pool.execute('DELETE FROM jobs WHERE id = ?', [jobId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }
    return res.json({ message: 'Job deleted successfully.' });
  } catch (err) {
    console.error('Admin delete job error:', err);
    return res.status(500).json({ error: 'Failed to delete job.' });
  }
});

// List applications
router.get('/applications', async (req, res) => {
  try {
    const { q = '', status = '' } = req.query;
    const conditions = ['1=1'];
    const params = [];

    if (q.trim()) {
      const like = `%${q.trim()}%`;
      conditions.push(
        "(CONCAT(a.first_name, ' ', a.last_name) LIKE ? OR a.email LIKE ? OR a.phone LIKE ? OR j.title LIKE ? OR j.job_code LIKE ?)"
      );
      params.push(like, like, like, like, like);
    }

    if (status && isValidApplicationStatus(status)) {
      conditions.push('a.status = ?');
      params.push(status);
    }

    const [applications] = await pool.execute(
      `SELECT
        a.*, j.title AS job_title, j.job_code
      FROM applications a
      INNER JOIN jobs j ON j.id = a.job_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY a.created_at DESC`,
      params
    );

    return res.json({ applications });
  } catch (err) {
    console.error('Admin list applications error:', err);
    return res.status(500).json({ error: 'Failed to load applications.' });
  }
});

// Update application status
router.patch('/applications/:id/status', async (req, res) => {
  try {
    const appId = Number(req.params.id);
    const status = String(req.body.status || '');
    if (!isValidApplicationStatus(status)) {
      return res.status(400).json({ error: 'Invalid application status.' });
    }

    const [result] = await pool.execute('UPDATE applications SET status = ? WHERE id = ?', [
      status,
      appId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    return res.json({ id: appId, status });
  } catch (err) {
    console.error('Update application status error:', err);
    return res.status(500).json({ error: 'Failed to update application status.' });
  }
});

// List talent pool submissions
router.get('/talent-pool', async (req, res) => {
  try {
    const { q = '', status = '' } = req.query;
    const conditions = ['1=1'];
    const params = [];

    if (q.trim()) {
      const like = `%${q.trim()}%`;
      conditions.push(
        "(CONCAT(first_name, ' ', last_name) LIKE ? OR email LIKE ? OR phone LIKE ? OR designation LIKE ? OR preferred_specialty LIKE ?)"
      );
      params.push(like, like, like, like, like);
    }

    if (status && isValidApplicationStatus(status)) {
      conditions.push('status = ?');
      params.push(status);
    }

    const [submissions] = await pool.execute(
      `SELECT * FROM talent_pool WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`,
      params
    );

    return res.json({ submissions });
  } catch (err) {
    console.error('Admin list talent pool error:', err);
    return res.status(500).json({ error: 'Failed to load talent pool submissions.' });
  }
});

// Update talent pool status
router.patch('/talent-pool/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '');
    if (!isValidApplicationStatus(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const [result] = await pool.execute('UPDATE talent_pool SET status = ? WHERE id = ?', [
      status,
      id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    return res.json({ id, status });
  } catch (err) {
    console.error('Update talent pool status error:', err);
    return res.status(500).json({ error: 'Failed to update status.' });
  }
});

// Secure authorized resume download
router.get('/resumes/:type/:id/download', async (req, res) => {
  try {
    const { type, id } = req.params;
    const recordId = Number(id);
    if (!['application', 'talent-pool'].includes(type) || Number.isNaN(recordId)) {
      return res.status(400).json({ error: 'Invalid download request.' });
    }

    const table = type === 'application' ? 'applications' : 'talent_pool';
    const [rows] = await pool.execute(
      `SELECT resume_original_name, resume_stored_name, resume_mime_type FROM ${table} WHERE id = ? LIMIT 1`,
      [recordId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Resume record not found.' });
    }

    const { resume_original_name, resume_stored_name, resume_mime_type } = rows[0];
    const safeStoredName = path.basename(resume_stored_name);
    const uploadDir = getUploadDir();
    const filePath = path.join(uploadDir, safeStoredName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Resume file is missing on server.' });
    }

    res.setHeader('Content-Type', resume_mime_type || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${resume_original_name.replace(/["\r\n]/g, '')}"`
    );
    return res.sendFile(filePath);
  } catch (err) {
    console.error('Resume download error:', err);
    return res.status(500).json({ error: 'Failed to download resume.' });
  }
});

module.exports = router;

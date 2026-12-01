const express = require('express');
const { pool } = require('../config/db');
const { applicationLimiter } = require('../middleware/rateLimiters');
const { handleResumeUpload, removeSavedResume } = require('../middleware/upload');
const { validateCandidatePayload } = require('../utils/validators');

const router = express.Router();

// Submit application for a specific job
router.post(
  '/applications',
  applicationLimiter,
  handleResumeUpload,
  async (req, res) => {
    try {
      const jobId = Number(req.body.job_id);
      if (!jobId || Number.isNaN(jobId)) {
        removeSavedResume(req.savedResume?.fullPath);
        return res.status(400).json({ error: 'Valid job ID is required.' });
      }

      const { errors, data } = validateCandidatePayload(req.body);
      if (errors.length > 0) {
        removeSavedResume(req.savedResume?.fullPath);
        return res.status(400).json({ error: errors[0], errors });
      }

      // Verify job exists, is published, and is not expired
      const [jobRows] = await pool.execute(
        `SELECT id, job_code, title
         FROM jobs
         WHERE id = ?
           AND status = 'published'
           AND (expiration_date IS NULL OR expiration_date >= CURDATE())
         LIMIT 1`,
        [jobId]
      );

      if (jobRows.length === 0) {
        removeSavedResume(req.savedResume?.fullPath);
        return res.status(404).json({ error: 'This job is no longer accepting applications.' });
      }

      // Prevent duplicate submission for the same job + email
      const [existing] = await pool.execute(
        'SELECT id FROM applications WHERE job_id = ? AND email = ? LIMIT 1',
        [jobId, data.email]
      );

      if (existing.length > 0) {
        removeSavedResume(req.savedResume?.fullPath);
        return res.status(409).json({
          error: 'An application with this email has already been submitted for this position.',
        });
      }

      const [result] = await pool.execute(
        `INSERT INTO applications (
          job_id, first_name, last_name, email, phone, designation,
          years_experience, resume_original_name, resume_stored_name,
          resume_mime_type, resume_size, consent_accepted, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
        [
          jobId,
          data.first_name,
          data.last_name,
          data.email,
          data.phone,
          data.designation,
          data.years_experience,
          req.savedResume.originalName,
          req.savedResume.storedName,
          req.savedResume.mimeType,
          req.savedResume.size,
          data.consent_accepted,
        ]
      );

      return res.status(201).json({
        message: 'Your application has been submitted successfully.',
        applicationId: result.insertId,
        jobCode: jobRows[0].job_code,
      });
    } catch (err) {
      removeSavedResume(req.savedResume?.fullPath);
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          error: 'An application with this email has already been submitted for this position.',
        });
      }
      console.error('Application submission error:', err);
      return res.status(500).json({ error: 'Failed to submit application.' });
    }
  }
);

// Submit general resume to talent pool
router.post(
  '/talent-pool',
  applicationLimiter,
  handleResumeUpload,
  async (req, res) => {
    try {
      const { errors, data } = validateCandidatePayload(req.body);
      if (errors.length > 0) {
        removeSavedResume(req.savedResume?.fullPath);
        return res.status(400).json({ error: errors[0], errors });
      }

      const [result] = await pool.execute(
        `INSERT INTO talent_pool (
          first_name, last_name, email, phone, designation,
          years_experience, preferred_specialty, preferred_location,
          resume_original_name, resume_stored_name, resume_mime_type,
          resume_size, consent_accepted, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
        [
          data.first_name,
          data.last_name,
          data.email,
          data.phone,
          data.designation,
          data.years_experience,
          data.preferred_specialty,
          data.preferred_location,
          req.savedResume.originalName,
          req.savedResume.storedName,
          req.savedResume.mimeType,
          req.savedResume.size,
          data.consent_accepted,
        ]
      );

      return res.status(201).json({
        message: 'Your resume has been added to our talent pool. A recruiter will reach out soon.',
        submissionId: result.insertId,
      });
    } catch (err) {
      removeSavedResume(req.savedResume?.fullPath);
      console.error('Talent pool submission error:', err);
      return res.status(500).json({ error: 'Failed to submit resume.' });
    }
  }
);

module.exports = router;

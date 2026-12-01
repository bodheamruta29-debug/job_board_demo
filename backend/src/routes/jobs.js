const express = require('express');
const { pool } = require('../config/db');
const {
  JOB_TYPES,
  STAFF_TYPES,
  SPECIALTIES,
  SHIFTS,
  PAY_FREQUENCIES,
} = require('../config/constants');

const router = express.Router();

// Public filter metadata
router.get('/meta', async (req, res) => {
  try {
    const [locations] = await pool.execute(
      `SELECT DISTINCT city, state
       FROM jobs
       WHERE status = 'published'
         AND (expiration_date IS NULL OR expiration_date >= CURDATE())
       ORDER BY state ASC, city ASC`
    );

    const [specialtiesRows] = await pool.execute(
      `SELECT DISTINCT specialty
       FROM jobs
       WHERE status = 'published'
         AND (expiration_date IS NULL OR expiration_date >= CURDATE())
       ORDER BY specialty ASC`
    );

    return res.json({
      jobTypes: JOB_TYPES,
      staffTypes: STAFF_TYPES,
      specialties: Array.from(
        new Set([...SPECIALTIES, ...specialtiesRows.map((r) => r.specialty)])
      ),
      shifts: SHIFTS,
      payFrequencies: PAY_FREQUENCIES,
      locations,
    });
  } catch (err) {
    console.error('Error fetching job metadata:', err);
    return res.status(500).json({ error: 'Failed to load filter options.' });
  }
});

// Public job listings with search, multi-filter, sort, pagination
router.get('/', async (req, res) => {
  try {
    const {
      q = '',
      location = '',
      job_type = '',
      staff_type = '',
      specialty = '',
      shift = '',
      city = '',
      state = '',
      sort = 'newest',
      page = '1',
      limit = '9',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [
      "status = 'published'",
      '(expiration_date IS NULL OR expiration_date >= CURDATE())',
    ];
    const params = [];

    if (q.trim()) {
      const like = `%${q.trim()}%`;
      conditions.push(
        '(title LIKE ? OR job_code LIKE ? OR specialty LIKE ? OR description LIKE ?)'
      );
      params.push(like, like, like, like);
    }

    if (location.trim()) {
      const locLike = `%${location.trim()}%`;
      conditions.push("(city LIKE ? OR state LIKE ? OR CONCAT(city, ', ', state) LIKE ?)");
      params.push(locLike, locLike, locLike);
    }

    if (city.trim()) {
      conditions.push('city = ?');
      params.push(city.trim());
    }

    if (state.trim()) {
      conditions.push('state = ?');
      params.push(state.trim());
    }

    const addMultiFilter = (column, rawVal) => {
      const items = String(rawVal || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      if (items.length > 0) {
        conditions.push(`${column} IN (${items.map(() => '?').join(', ')})`);
        params.push(...items);
      }
    };

    addMultiFilter('job_type', job_type);
    addMultiFilter('staff_type', staff_type);
    addMultiFilter('specialty', specialty);
    addMultiFilter('shift', shift);

    const whereClause = conditions.join(' AND ');

    let orderBy = 'COALESCE(published_at, created_at) DESC, id DESC';
    if (sort === 'highest_paying') {
      // Normalize pay roughly to weekly equivalent for fair comparison across frequencies
      orderBy = `
        CASE pay_frequency
          WHEN 'Weekly' THEN pay_max
          WHEN 'Hourly' THEN pay_max * COALESCE(hours_per_week, 36)
          WHEN 'Annual' THEN pay_max / 52
          ELSE pay_max
        END DESC, id DESC
      `;
    }

    const countSql = `SELECT COUNT(*) AS total FROM jobs WHERE ${whereClause}`;
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    const listSql = `
      SELECT
        id, job_code, title, job_type, staff_type, specialty,
        city, state, pay_min, pay_max, pay_frequency, shift,
        contract_duration, hours_per_week, expiration_date,
        published_at, created_at
      FROM jobs
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [jobs] = await pool.query(listSql, [...params, limitNum, offset]);

    return res.json({
      jobs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    console.error('Error listing public jobs:', err);
    return res.status(500).json({ error: 'Failed to load jobs.' });
  }
});

// Public single job details by job_code or numeric id
router.get('/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    const isNumeric = /^\d+$/.test(identifier);

    const [rows] = await pool.execute(
      `SELECT
        id, job_code, title, job_type, staff_type, specialty,
        city, state, pay_min, pay_max, pay_frequency, shift,
        contract_duration, hours_per_week, description, requirements,
        benefits, expiration_date, published_at, created_at
      FROM jobs
      WHERE ${isNumeric ? 'id = ?' : 'job_code = ?'}
        AND status = 'published'
        AND (expiration_date IS NULL OR expiration_date >= CURDATE())
      LIMIT 1`,
      [identifier]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Job not found or no longer active.' });
    }

    return res.json({ job: rows[0] });
  } catch (err) {
    console.error('Error fetching job detail:', err);
    return res.status(500).json({ error: 'Failed to load job details.' });
  }
});

module.exports = router;

// KIITKatalog v1 → v2 Migration Script
// Run with: node migrate.mjs
// Make sure your Next.js dev server is running on localhost:3000

const BASE_URL = 'http://localhost:3000';

// ─── V1 MOCK DATA ────────────────────────────────────────────────────────────

const branches = [
  { id: 'cse',  school: 'SCE' },
  { id: 'it',   school: 'SCE' },
  { id: 'csse', school: 'SCE' },
  { id: 'csce', school: 'SCE' },
  { id: 'etc',  school: 'SEE' },
  { id: 'eee',  school: 'SEE' },
  { id: 'ecse', school: 'SEE' },
];

const subjects = [
  // CSE - 1st semester
  { id: 'PH10001',  name: 'Physics',                                        branchId: 'cse', semester: 1 },
  { id: 'MA11001',  name: 'Differential Equations & Linear Algebra',         branchId: 'cse', semester: 1 },
  { id: 'LS10001',  name: 'Science of Living Systems',                       branchId: 'cse', semester: 1 },
  { id: 'CH10003',  name: 'Environmental Science',                           branchId: 'cse', semester: 1 },
  { id: 'EE10001',  name: 'Elements of Machine Learning',                    branchId: 'cse', semester: 1 },
  { id: 'ME10001',  name: 'Engineering Mechanics',                           branchId: 'cse', semester: 1 },
  { id: 'EC10003',  name: 'Biomedical Engineering',                          branchId: 'cse', semester: 1 },
  { id: 'EE10003',  name: 'Basic Instrumentation',                           branchId: 'cse', semester: 1 },
  { id: 'CH10005',  name: 'Nanoscience',                                     branchId: 'cse', semester: 1 },
  { id: 'PH10003',  name: 'Smart Materials',                                 branchId: 'cse', semester: 1 },
  { id: 'LS10003',  name: 'Molecular Diagnostics',                           branchId: 'cse', semester: 1 },
  { id: 'PE10002',  name: 'Science of Public Health',                        branchId: 'cse', semester: 1 },
  { id: 'MA10003',  name: 'Optimization Techniques',                         branchId: 'cse', semester: 1 },
  // CSE - 2nd semester
  { id: 'CH10001',  name: 'Chemistry',                                       branchId: 'cse', semester: 2 },
  { id: 'MA11002',  name: 'Transform Calculus & Numerical Analysis',         branchId: 'cse', semester: 2 },
  { id: 'HS10001',  name: 'English',                                         branchId: 'cse', semester: 2 },
  { id: 'EC10001',  name: 'Basic Electronics',                               branchId: 'cse', semester: 2 },
  { id: 'CE10001',  name: 'Basic Civil Engineering',                         branchId: 'cse', semester: 2 },
  { id: 'ME10003',  name: 'Basic Mechanical Engineering',                    branchId: 'cse', semester: 2 },
  { id: 'EE10002',  name: 'Basic Electrical Engineering',                    branchId: 'cse', semester: 2 },
  { id: 'HS10013',  name: 'Society, Science, and Technology',                branchId: 'cse', semester: 2 },
  { id: 'HS10202',  name: 'Essential of Management',                         branchId: 'cse', semester: 2 },
  { id: 'HS10102',  name: 'Shades of Economics',                             branchId: 'cse', semester: 2 },
  { id: 'HS10123',  name: 'India Economy Post Liberalisation',               branchId: 'cse', semester: 2 },
  { id: 'SO10043',  name: 'Socio-Political Environment',                     branchId: 'cse', semester: 2 },
  { id: 'PS10043',  name: 'Thinking Perspectives',                           branchId: 'cse', semester: 2 },
  { id: 'PS10045',  name: 'Creativity, Innovation and Entrepreneurship',     branchId: 'cse', semester: 2 },
  { id: 'EX17001',  name: 'Community/Environment-based Project',             branchId: 'cse', semester: 2 },
  // CSE - 3rd semester
  { id: 'EX20003',  name: 'Scientific and Technical Writing',                branchId: 'cse', semester: 3 },
  { id: 'MA21001',  name: 'Probability and Statistics',                      branchId: 'cse', semester: 3 },
  { id: 'EX20001',  name: 'Industry 4.0 Technologies',                       branchId: 'cse', semester: 3 },
  { id: 'CS21001',  name: 'Data Structures',                                 branchId: 'cse', semester: 3 },
  { id: 'EC20005',  name: 'Digital Systems Design',                          branchId: 'cse', semester: 3 },
  { id: 'CS21003',  name: 'Automata Theory and Formal Languages',            branchId: 'cse', semester: 3 },
  { id: 'HS20220',  name: 'Organizational Behavior',                         branchId: 'cse', semester: 3 },
  { id: 'HS20120',  name: 'Economics of Development',                        branchId: 'cse', semester: 3 },
  { id: 'HS20122',  name: 'International Economic Cooperation',              branchId: 'cse', semester: 3 },
  // CSE - 4th semester
  // EX20003, HS20220, HS20120, HS20122 are dupes — same subject, linked to sem 4 too
  { id: 'EX20003',  name: 'Scientific and Technical Writing',                branchId: 'cse', semester: 4 },
  { id: 'MA21002',  name: 'Discrete Structures',                             branchId: 'cse', semester: 4 },
  { id: 'CS20002',  name: 'Operating Systems',                               branchId: 'cse', semester: 4 },
  { id: 'CS20004',  name: 'Object Oriented Programming in JAVA',             branchId: 'cse', semester: 4 },
  { id: 'CS20006',  name: 'Database Management Systems',                     branchId: 'cse', semester: 4 },
  { id: 'CS21002',  name: 'Computer Organization and Architecture',          branchId: 'cse', semester: 4 },
  { id: 'HS20220',  name: 'Organizational Behavior',                         branchId: 'cse', semester: 4 },
  { id: 'HS20120',  name: 'Economics of Development',                        branchId: 'cse', semester: 4 },
  { id: 'HS20122',  name: 'International Economic Cooperation',              branchId: 'cse', semester: 4 },
  // CSE - 5th semester
  { id: 'CS31001',  name: 'Software Engineering',                            branchId: 'cse', semester: 5 },
  { id: 'CS30003',  name: 'Computer Networks',                               branchId: 'cse', semester: 5 },
  { id: 'CS30001',  name: 'Design & Analysis of Algorithms',                 branchId: 'cse', semester: 5 },
  { id: 'HS30101',  name: 'Engineering Economics & Costing',                 branchId: 'cse', semester: 5 },
  { id: 'CS30009',  name: 'Distributed Operating Systems',                   branchId: 'cse', semester: 5 },
  { id: 'CS30011',  name: 'Computational Intelligence',                      branchId: 'cse', semester: 5 },
  { id: 'CS30005',  name: 'High Performance Computing',                      branchId: 'cse', semester: 5 },
  { id: 'EC30007',  name: 'ARM and Advanced Microprocessors',                branchId: 'cse', semester: 5 },
  { id: 'CS30007',  name: 'Multi-Core Programming',                          branchId: 'cse', semester: 5 },
  { id: 'CM30006',  name: 'Compiler',                                        branchId: 'cse', semester: 5 },
  { id: 'CS30013',  name: 'Data Mining and Data Warehousing',                branchId: 'cse', semester: 5 },
  { id: 'CS30015',  name: 'Image Processing and Applications',               branchId: 'cse', semester: 5 },
  // CSE - 6th semester
  { id: 'CS31002',  name: 'Machine Learning',                                branchId: 'cse', semester: 6 },
  { id: 'CS30002',  name: 'Artificial Intelligence',                         branchId: 'cse', semester: 6 },
  { id: 'HS30401',  name: 'Universal Human Values',                          branchId: 'cse', semester: 6 },
  { id: 'CS30010',  name: 'Cloud Computing',                                 branchId: 'cse', semester: 6 },
  { id: 'CS30026',  name: 'Computer Vision',                                 branchId: 'cse', semester: 6 },
  { id: 'CS30012',  name: 'Software Project Management',                     branchId: 'cse', semester: 6 },
  { id: 'CS30014',  name: 'Time Series Forecasting',                         branchId: 'cse', semester: 6 },
  { id: 'CS30016',  name: 'Natural Language Processing',                     branchId: 'cse', semester: 6 },
  // CSE - 7th semester
  { id: 'EX40003',  name: 'Engineering Professional Practice',               branchId: 'cse', semester: 7 },
  { id: 'CS40001',  name: 'Deep Learning Techniques',                        branchId: 'cse', semester: 7 },
  { id: 'CS40003',  name: 'Software Testing and Automation',                 branchId: 'cse', semester: 7 },
  { id: 'CS40005',  name: 'Human Computer Interaction',                      branchId: 'cse', semester: 7 },
  { id: 'CS40007',  name: 'Computer Graphics and Multimedia Systems',        branchId: 'cse', semester: 7 },
  { id: 'CS40009',  name: 'Principles of Cryptography',                      branchId: 'cse', semester: 7 },
  // CSE - 8th semester
  { id: 'CS40002',  name: 'Nature Inspired Computing',                       branchId: 'cse', semester: 8 },
  { id: 'CS40004',  name: 'IOT and Applications',                            branchId: 'cse', semester: 8 },
  { id: 'CS40006',  name: 'Agile Software Development',                      branchId: 'cse', semester: 8 },
  { id: 'CS40008',  name: 'Social Network Analysis',                         branchId: 'cse', semester: 8 },
  { id: 'CS40010',  name: 'Augmented and Virtual Reality',                   branchId: 'cse', semester: 8 },

  // ETC - 3rd semester
  { id: 'EX20003',  name: 'Scientific and Technical Writing',                branchId: 'etc', semester: 3 },
  { id: 'MA21001',  name: 'Probability and Statistics',                      branchId: 'etc', semester: 3 },
  { id: 'EC20001',  name: 'Signals and Systems',                             branchId: 'etc', semester: 3 },
  { id: 'EC20003',  name: 'Electromagnetic Theory and Antennas',             branchId: 'etc', semester: 3 },
  { id: 'EC20007',  name: 'Semiconductor Technology',                        branchId: 'etc', semester: 3 },
  { id: 'EC21001',  name: 'Electronic Circuits',                             branchId: 'etc', semester: 3 },
  // ETC - 4th semester
  { id: 'MA21006',  name: 'Vectors, Differential Equations and Complex Analysis', branchId: 'etc', semester: 4 },
  { id: 'EC20002',  name: 'Microprocessors and Embedded Systems',            branchId: 'etc', semester: 4 },
  { id: 'EC21002',  name: 'Communication Systems and Techniques',            branchId: 'etc', semester: 4 },
  { id: 'CS20001',  name: 'Concepts of Data Structures and Algorithms',      branchId: 'etc', semester: 4 },
  { id: 'EX20001',  name: 'Industry 4.0 Technologies',                       branchId: 'etc', semester: 4 },
  { id: 'EC21001',  name: 'Electronic Circuits',                             branchId: 'etc', semester: 4 },
  // ETC - 5th semester
  { id: 'EC30001',  name: 'Microwave Engineering',                           branchId: 'etc', semester: 5 },
  { id: 'EC30003',  name: 'Linear and Digital Control System',               branchId: 'etc', semester: 5 },
  { id: 'HS30101',  name: 'Engineering Economics',                           branchId: 'etc', semester: 5 },
  // ETC - 6th semester
  { id: 'EC30002',  name: 'Wireless Mobile Communication',                   branchId: 'etc', semester: 6 },
  { id: 'EC30004',  name: 'Data Communication and Networking',               branchId: 'etc', semester: 6 },
  { id: 'EC30005',  name: 'VLSI Circuits and Systems',                       branchId: 'etc', semester: 6 },
  { id: 'HS30401',  name: 'Universal Human Values',                          branchId: 'etc', semester: 6 },
  // ETC - 7th semester
  { id: 'EX40003',  name: 'Engineering Professional Practice',               branchId: 'etc', semester: 7 },
  { id: 'EX40001',  name: 'Research Methods and Ethics',                     branchId: 'etc', semester: 7 },
  // ETC - 8th: empty, skipped

  // EEE - 3rd semester
  { id: 'EX20003',  name: 'Scientific and Technical Writing',                branchId: 'eee', semester: 3 },
  { id: 'MA21001',  name: 'Probability and Statistics',                      branchId: 'eee', semester: 3 },
  { id: 'EC20001',  name: 'Signals and Systems',                             branchId: 'eee', semester: 3 },
  { id: 'EC20003',  name: 'Electromagnetic Theory and Antennas',             branchId: 'eee', semester: 3 },
  { id: 'EE20001',  name: 'Network Theory',                                  branchId: 'eee', semester: 3 },
  { id: 'EC21001',  name: 'Electronic Circuits',                             branchId: 'eee', semester: 3 },
  // EEE - 4th semester
  { id: 'MA21006',  name: 'Vectors, Differential Equations and Complex Analysis', branchId: 'eee', semester: 4 },
  { id: 'EC20003',  name: 'Electromagnetic Theory and Antennas',             branchId: 'eee', semester: 4 },
  { id: 'EE20010',  name: 'Electrical Machines',                             branchId: 'eee', semester: 4 },
  { id: 'EL20002',  name: 'Instrumentation and Control Systems',             branchId: 'eee', semester: 4 },
  { id: 'EX20001',  name: 'Industry 4.0 Technologies',                       branchId: 'eee', semester: 4 },
  // EEE - 5th semester
  { id: 'EC20002',  name: 'Microprocessors and Embedded Systems',            branchId: 'eee', semester: 5 },
  { id: 'EE30007',  name: 'Power Transmission and Distribution',             branchId: 'eee', semester: 5 },
  { id: 'HS30101',  name: 'Engineering Economics',                           branchId: 'eee', semester: 5 },
  // EEE - 6th semester
  { id: 'EC20008',  name: 'Communication Engineering',                       branchId: 'eee', semester: 6 },
  { id: 'EE30005',  name: 'Power Electronics and Drives',                    branchId: 'eee', semester: 6 },
  { id: 'EE30006',  name: 'Power System Operation and Control',              branchId: 'eee', semester: 6 },
  { id: 'HS30401',  name: 'Universal Human Values',                          branchId: 'eee', semester: 6 },
  // EEE - 7th semester
  { id: 'EX40003',  name: 'Engineering Professional Practice',               branchId: 'eee', semester: 7 },
  { id: 'EX40001',  name: 'Research Methods and Ethics',                     branchId: 'eee', semester: 7 },
  // EEE - 8th: empty, skipped

  // ECSE - 3rd semester
  { id: 'EX20003',  name: 'Scientific and Technical Writing',                branchId: 'ecse', semester: 3 },
  { id: 'MA21001',  name: 'Probability and Statistics',                      branchId: 'ecse', semester: 3 },
  { id: 'EC20001',  name: 'Signals and Systems',                             branchId: 'ecse', semester: 3 },
  { id: 'CS21001',  name: 'Data Structures',                                 branchId: 'ecse', semester: 3 },
  { id: 'EC21001',  name: 'Electronic Circuits',                             branchId: 'ecse', semester: 3 },
  { id: 'CS20005',  name: 'Computer System and Architecture',                branchId: 'ecse', semester: 3 },
  // ECSE - 4th semester
  { id: 'MA21002',  name: 'Discrete Mathematics',                            branchId: 'ecse', semester: 4 },
  { id: 'CS20002',  name: 'Operating Systems',                               branchId: 'ecse', semester: 4 },
  { id: 'EC20008',  name: 'Communication Engineering',                       branchId: 'ecse', semester: 4 },
  { id: 'CS20006',  name: 'Database Management Systems',                     branchId: 'ecse', semester: 4 },
  { id: 'EX20001',  name: 'Industry 4.0 Technologies',                       branchId: 'ecse', semester: 4 },
  // ECSE - 5th semester
  { id: 'CS30001',  name: 'Design and Analysis of Algorithms',               branchId: 'ecse', semester: 5 },
  { id: 'EC20002',  name: 'Microprocessors and Embedded Systems',            branchId: 'ecse', semester: 5 },
  { id: 'HS30101',  name: 'Engineering Economics',                           branchId: 'ecse', semester: 5 },
  // ECSE - 6th semester
  { id: 'CS31001',  name: 'Software Engineering',                            branchId: 'ecse', semester: 6 },
  { id: 'EC30005',  name: 'VLSI Circuits and Systems',                       branchId: 'ecse', semester: 6 },
  { id: 'CS30003',  name: 'Computer Networks',                               branchId: 'ecse', semester: 6 },
  { id: 'HS30401',  name: 'Universal Human Values',                          branchId: 'ecse', semester: 6 },
  // ECSE - 7th semester
  { id: 'EX40003',  name: 'Engineering Professional Practice',               branchId: 'ecse', semester: 7 },
  { id: 'EX40001',  name: 'Research Methods and Ethics',                     branchId: 'ecse', semester: 7 },
  // ECSE - 8th: empty, skipped
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const log = {
  info:    (msg) => console.log(`  ℹ  ${msg}`),
  ok:      (msg) => console.log(`  ✓  ${msg}`),
  warn:    (msg) => console.log(`  ⚠  ${msg}`),
  error:   (msg) => console.log(`  ✗  ${msg}`),
  section: (msg) => console.log(`\n${'─'.repeat(60)}\n  ${msg}\n${'─'.repeat(60)}`),
};

async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function put(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function healthCheck() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

async function migrate() {
  console.log('\n🚀 KIITKatalog v1 → v2 Migration\n');

  // 0. Health check
  log.section('Step 0: Checking server');
  const alive = await healthCheck();
  if (!alive) {
    log.warn('Health check failed — server may still be up, continuing anyway...');
  } else {
    log.ok('Server is up');
  }

  // semesterMap: "branchId-semesterNumber" → MongoDB _id
  const semesterMap = {};
  // subjectMap: "subjectCode (admin_name)" → MongoDB _id
  const subjectMap = {};

  // ── STEP 1: Create all semesters ──────────────────────────────────────────
  log.section('Step 1: Creating semesters (7 branches × 8 = 56)');

  for (const branch of branches) {
    for (let sem = 1; sem <= 8; sem++) {
      const key = `${branch.id}-${sem}`;
      const { status, data } = await post('/api/admin/semesters', {
        semester_number: sem,
        branch: branch.id.toUpperCase(),
        school: branch.school,
      });

      if (status === 201) {
        semesterMap[key] = data.semester._id;
        log.ok(`Created semester ${sem} for ${branch.id.toUpperCase()}`);
      } else if (status === 409) {
        // Already exists — fetch it
        log.warn(`Semester ${sem}/${branch.id.toUpperCase()} already exists, will fetch ID later`);
      } else {
        log.error(`Failed semester ${sem}/${branch.id}: ${JSON.stringify(data)}`);
      }
    }
  }

  // If any semesters already existed (409), fetch all and fill the map
  const existingCount = Object.keys(semesterMap).length;
  if (existingCount < 56) {
    log.info('Fetching all semesters to fill missing IDs from conflicts...');
    const res = await fetch(`${BASE_URL}/api/admin/semesters`);
    const { semesters } = await res.json();
    for (const s of semesters) {
      const key = `${s.branch.toLowerCase()}-${s.semester_number}`;
      if (!semesterMap[key]) {
        semesterMap[key] = s._id;
        log.ok(`Resolved existing semester: ${key}`);
      }
    }
  }

  log.info(`Semester map has ${Object.keys(semesterMap).length} entries`);

  // ── STEP 2: Create unique subjects ───────────────────────────────────────
  log.section('Step 2: Creating canonical subjects (deduped by subject code)');

  // Build deduplicated subject list — one entry per unique id (subject code)
  const uniqueSubjects = new Map();
  for (const s of subjects) {
    if (!s.id || !s.name) continue; // skip empty 8th sem placeholders
    if (!uniqueSubjects.has(s.id)) {
      uniqueSubjects.set(s.id, s.name.trim());
    }
  }

  log.info(`${uniqueSubjects.size} unique subjects to create`);

  for (const [code, name] of uniqueSubjects) {
    const { status, data } = await post('/api/admin/subjects', {
      admin_name: code,
      display_name: name,
    });

    if (status === 201) {
      subjectMap[code] = data.subject._id;
      log.ok(`Created subject: ${code} — ${name}`);
    } else if (status === 409) {
      log.warn(`Subject ${code} already exists`);
    } else {
      log.error(`Failed subject ${code}: ${JSON.stringify(data)}`);
    }
  }

  // Fetch all subjects to fill any conflict gaps
  const subjectRes = await fetch(`${BASE_URL}/api/admin/subjects`);
  const { subjects: allSubjects } = await subjectRes.json();
  for (const s of allSubjects) {
    if (!subjectMap[s.admin_name]) {
      subjectMap[s.admin_name] = s._id;
    }
  }

  log.info(`Subject map has ${Object.keys(subjectMap).length} entries`);

  // ── STEP 3: Link subjects to semesters ───────────────────────────────────
  log.section('Step 3: Linking subjects to semesters');

  let linked = 0;
  let skipped = 0;
  let failed = 0;

  for (const s of subjects) {
    if (!s.id || !s.name) { skipped++; continue; } // skip empty placeholders

    const semKey = `${s.branchId}-${s.semester}`;
    const semId = semesterMap[semKey];
    const subId = subjectMap[s.id];

    if (!semId) {
      log.error(`No semester ID found for key: ${semKey}`);
      failed++;
      continue;
    }
    if (!subId) {
      log.error(`No subject ID found for code: ${s.id}`);
      failed++;
      continue;
    }

    const { status, data } = await put(
      `/api/admin/semesters/${semId}/subjects`,
      { subject_id: subId }
    );

    if (status === 200 || status === 201) {
      log.ok(`Linked ${s.id} → ${semKey}`);
      linked++;
    } else if (status === 409) {
      log.warn(`Already linked: ${s.id} → ${semKey}`);
      skipped++;
    } else {
      log.error(`Failed linking ${s.id} → ${semKey}: ${JSON.stringify(data)}`);
      failed++;
    }
  }

  // ── SUMMARY ───────────────────────────────────────────────────────────────
  log.section('Migration Complete');
  console.log(`  Semesters created : ${Object.keys(semesterMap).length}`);
  console.log(`  Subjects created  : ${Object.keys(subjectMap).length}`);
  console.log(`  Links created     : ${linked}`);
  console.log(`  Skipped (dupes)   : ${skipped}`);
  console.log(`  Failures          : ${failed}`);
  if (failed > 0) {
    console.log('\n  ⚠  Check errors above and re-run — script is idempotent.');
  } else {
    console.log('\n  ✅  All done. No failures.');
  }
}

migrate().catch(console.error);

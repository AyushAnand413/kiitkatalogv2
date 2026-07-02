import fs from 'fs/promises';
import path from 'path';

const API_BASE = 'http://localhost:3000/api/admin';
const PYQ_DIR = './cleaned-file-names';
const SKIPPED_DIR = './skipped-pyq-uploads';
const FAILED_JSON = './failed-db-entries.json';

const args = process.argv.slice(2);
const isTestMode = args.includes('--test');
const testFolder = isTestMode ? args[args.indexOf('--test') + 1] : null;
const isFullMode = args.includes('--full');

if (!isTestMode && !isFullMode) {
    console.error('Usage: node seed-papers.mjs --test <folderName> OR node seed-papers.mjs --full');
    process.exit(1);
}

if (isTestMode && !testFolder) {
    console.error('Error: --test flag requires a folder name (e.g. node seed-papers.mjs --test CS30002)');
    process.exit(1);
}

const FOLDER_TYPE_MAP = {
    'midsem': 'midsem',
    'makeupmidsem': 'makeup-midsem',
    'endsem': 'endsem'
};

async function moveItem(sourcePath, relativeDestPath) {
    const destPath = path.join(SKIPPED_DIR, relativeDestPath);
    await fs.mkdir(path.dirname(destPath), { recursive: true });
    await fs.rename(sourcePath, destPath);
    console.log(`[SKIPPED] Moved to ${destPath}`);
}

async function recordFailedDBEntry(payload, errorMsg) {
    let failedEntries = [];
    try {
        const data = await fs.readFile(FAILED_JSON, 'utf-8');
        failedEntries = JSON.parse(data);
    } catch (e) {
        // File doesnt exist or empty
    }
    failedEntries.push({ payload, error: errorMsg, timestamp: new Date().toISOString() });
    await fs.writeFile(FAILED_JSON, JSON.stringify(failedEntries, null, 2));
}

async function getSubjects() {
    console.log('[INFO] Fetching subjects from DB...');
    const res = await fetch(`${API_BASE}/subjects`);
    if (!res.ok) {
        throw new Error(`Failed to fetch subjects: ${res.statusText}`);
    }
    const json = await res.json();
    const subjects = json.subjects || json.data || (Array.isArray(json) ? json : []); // Handle standard vs wrapped response

    const map = {};
    for (const sub of subjects) {
        map[sub.admin_name] = sub._id;
    }
    console.log(`[INFO] Loaded ${Object.keys(map).length} subjects.`);
    return map;
}

async function processFile(filePath, relativePath, subjectCode, dbSubjectId, examTypeDir) {
    const fileName = path.basename(filePath);

    // Rule 5: First 4 characters must be a year (e.g. 2023_01.pdf or 2023.pdf)
    const match = fileName.match(/^(\d{4}).*\.pdf$/i);
    if (!match) {
        console.warn(`[WARN] Invalid file format: ${fileName}. Skipping.`);
        await moveItem(filePath, relativePath);
        return;
    }

    const year = parseInt(match[1], 10);
    const mappedExamType = FOLDER_TYPE_MAP[examTypeDir];

    const keyname_prefix = `${subjectCode}_${mappedExamType}_${fileName.replace(/\.pdf$/i, '')}`;

    // Rule 6: Get presigned URL
    console.log(`[INFO] Generating URL for ${fileName} as ${mappedExamType}`);
    const urlRes = await fetch(`${API_BASE}/upload/generate-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyname_prefix })
    });

    if (!urlRes.ok) {
        console.error(`[ERROR] Failed to get URL for ${fileName}. Status: ${urlRes.status}`);
        return;
    }

    const { presignedUrl, s3Key } = await urlRes.json();

    // Rule 7: Upload to R2
    console.log(`[INFO] Uploading ${fileName} to R2 bucket...`);
    const fileBuffer = await fs.readFile(filePath);
    const uploadRes = await fetch(presignedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/pdf' },
        body: fileBuffer
    });

    if (!uploadRes.ok) {
        console.error(`[ERROR] R2 Upload failed for ${fileName}.`);
        return;
    }
    console.log(`[SUCCESS] Uploaded to R2: ${s3Key}`);

    // Rule 8: Create DB Entry
    const dbPayload = {
        subjectId: dbSubjectId,
        year: year,
        paperType: mappedExamType,
        r2StorageKey: s3Key
    };

    console.log(`[INFO] Creating DB record for ${fileName}...`);
    const dbRes = await fetch(`${API_BASE}/papers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dbPayload)
    });

    if (!dbRes.ok) {
        const errorText = await dbRes.text();
        console.error(`[ERROR] DB creation failed for ${fileName}: ${errorText}`);
        // Rule 11: Fail safely to JSON
        await recordFailedDBEntry(dbPayload, errorText);
    } else {
        console.log(`[SUCCESS] DB record created for ${fileName}.`);
    }
}

async function main() {
    try {
        const dbSubjectMap = await getSubjects();

        // Ensure skipped directory exists
        await fs.mkdir(SKIPPED_DIR, { recursive: true });

        const pyqContent = await fs.readdir(PYQ_DIR, { withFileTypes: true });
        const folders = pyqContent.filter(dirent => dirent.isDirectory()).map(d => d.name);

        for (const folder of folders) {
            if (isTestMode && folder !== testFolder) continue;

            console.log(`\n==============================================`);
            console.log(`[START] Processing subject folder: ${folder}`);

            const subjectDir = path.join(PYQ_DIR, folder);

            // Rule 10: If directory name isn't in dbSubjectList, move entire folder
            if (!dbSubjectMap[folder]) {
                console.warn(`[WARN] Subject ${folder} not found in DB. Moving folder to skipped.`);
                await moveItem(subjectDir, folder);
                continue;
            }

            const subjectId = dbSubjectMap[folder];
            const examTypeDirs = await fs.readdir(subjectDir, { withFileTypes: true });

            for (const examDirent of examTypeDirs) {
                if (!examDirent.isDirectory()) continue;

                const examType = examDirent.name;
                if (!FOLDER_TYPE_MAP[examType]) {
                    console.warn(`[WARN] Unknown exam type directory: ${examType} in ${folder}. Moving it.`);
                    await moveItem(path.join(subjectDir, examType), path.join(folder, examType));
                    continue;
                }

                console.log(`-- Checking ${examType} folder --`);
                const examDirPath = path.join(subjectDir, examType);
                const files = await fs.readdir(examDirPath, { withFileTypes: true });

                for (const fileDirent of files) {
                    if (!fileDirent.isFile()) continue;

                    const filePath = path.join(examDirPath, fileDirent.name);
                    const relativePath = path.join(folder, examType, fileDirent.name);

                    await processFile(filePath, relativePath, folder, subjectId, examType);
                }
            }
        }

        console.log(`\n[DONE] Execution completed successfully.`);
        if (isTestMode) {
            console.log(`Test mode finished on folder: ${testFolder}`);
        }
    } catch (err) {
        console.error(`[FATAL ERROR]`, err);
        process.exit(1);
    }
}

main();

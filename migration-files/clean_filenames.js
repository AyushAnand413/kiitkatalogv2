const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, 'skipped-pyq-uploads');
const destDir = path.join(__dirname, 'cleaned-file-names');

// Function to check if any 4 consecutive characters form a valid year
function findYear(filename) {
    for (let i = 0; i <= filename.length - 4; i++) {
        const sub = filename.substring(i, i + 4);
        // Check if substring is exactly 4 digits
        if (/^\d{4}$/.test(sub)) {
            const year = parseInt(sub, 10);
            // Check if it falls within the last 20 years up to 2026
            if (year >= 2006 && year <= 2026) {
                return year;
            }
        }
    }
    return null;
}

async function processDirectory() {
    if (!fs.existsSync(sourceDir)) {
        console.error(`Source directory does not exist: ${sourceDir}`);
        return;
    }

    const subjects = fs.readdirSync(sourceDir, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    let movedCount = 0;

    for (const subject of subjects) {
        const subjectPath = path.join(sourceDir, subject);
        const examTypes = fs.readdirSync(subjectPath, { withFileTypes: true })
            .filter(dirent => dirent.isDirectory())
            .map(dirent => dirent.name);

        for (const examType of examTypes) {
            const examPath = path.join(subjectPath, examType);
            const files = fs.readdirSync(examPath, { withFileTypes: true })
                .filter(dirent => dirent.isFile())
                .map(dirent => dirent.name);

            const yearCounters = {};

            // Sort files to ensure deterministic assignment of counters based on original filenames
            files.sort();

            for (const file of files) {
                const year = findYear(file);
                if (year !== null) {
                    const ext = path.extname(file);
                    
                    if (!yearCounters[year]) {
                        yearCounters[year] = 1;
                    } else {
                        yearCounters[year]++;
                    }

                    const counterStr = String(yearCounters[year]).padStart(2, '0');
                    const newFileName = `${year}_${counterStr}${ext}`;

                    const destSubjectExamDir = path.join(destDir, subject, examType);
                    // Create destination directory if it doesn't exist
                    fs.mkdirSync(destSubjectExamDir, { recursive: true });

                    const sourceFilePath = path.join(examPath, file);
                    const destFilePath = path.join(destSubjectExamDir, newFileName);

                    // Move the file
                    fs.renameSync(sourceFilePath, destFilePath);
                    console.log(`Moved: ${path.join(subject, examType, file)} -> ${path.join(subject, examType, newFileName)}`);
                    movedCount++;
                }
            }
        }
    }
    console.log(`\nProcess completed. Successfully moved ${movedCount} files.`);
}

processDirectory();

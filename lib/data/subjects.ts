'use cache';
import { cacheLife, cacheTag } from 'next/cache';
import dbConnect from '@/lib/mongodb';
import { Subject, Semester, Paper, Question } from '@/models';
import { Types } from 'mongoose';

export async function getSubjectMeta(id: string) {
    cacheLife('max');
    cacheTag(`subject-${id}`);


    if (!Types.ObjectId.isValid(id)) {
        return {
            code: id,
            name: 'Subject',
            semesterId: '',
            semester: 0,
            school: '',
            branch: '',
            totalPapers: 0,
            totalQuestions: 0,
            totalSolutions: 0,
            years: '—',
        };
    }

    await dbConnect();
    
    const [subject, semester, papers] = await Promise.all([
        Subject.findById(id).lean(),
        Semester.findOne({ subject_ids: id }).lean(),
        Paper.find({ subject_id: id }).lean(),
    ]);

    let questionCount = 0;
    let solutionCount = 0;
    let years: number[] = [];

    if (papers.length > 0) {
        years = papers.map((p: any) => p.year);

        const paperIds = papers.map((p: any) => p._id);

        const [qCount, sCount] = await Promise.all([
            Question.countDocuments({ paper_id: { $in: paperIds } }),
            Question.countDocuments({ paper_id: { $in: paperIds }, solution_id: { $ne: null } })
        ]);

        questionCount = qCount;
        solutionCount = sCount;
    }

    return {
        code: subject?.admin_name ?? id,
        name: subject?.display_name ?? 'Subject',
        semesterId: semester?._id?.toString() ?? '',
        semester: semester?.semester_number ?? 0,
        school: semester?.school ?? '',
        branch: semester?.branch ?? '',
        totalPapers: papers.length,
        totalQuestions: questionCount,
        totalSolutions: solutionCount,
        years: years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : '—',
    };
}

'use cache';
import { cacheLife, cacheTag } from 'next/cache';
import dbConnect from '@/lib/mongodb';
import { Paper, Question } from '@/models';
import { Types } from 'mongoose';

export async function getPapersForSubject(subjectId: string) {
  cacheLife('max');
  cacheTag(`subject-papers-${subjectId}`);

  await dbConnect();
  
  if (!Types.ObjectId.isValid(subjectId)) {
    return [];
  }

  const papers = await Paper.find({
    subject_id: subjectId,
    is_active: true,
  })
    .sort({ year: -1 })
    .lean();

  return papers.map((p: any) => ({
    ...p,
    _id: p._id.toString(),
    subject_id: p.subject_id.toString(),
    uploaded_by: p.uploaded_by ? p.uploaded_by.toString() : undefined,
    contribution_id: p.contribution_id ? p.contribution_id.toString() : null,
  }));
}

export async function getPaperWithQuestions(paperId: string) {
  cacheLife('max');
  cacheTag(`paper-${paperId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(paperId)) {
    return { paper: null, questions: [] };
  }

  const [paperDoc, questionDocs] = await Promise.all([
    Paper.findOne({ _id: paperId, is_active: true }).lean(),
    Question.find({ paper_id: paperId, is_active: true }).lean()
  ]);

  if (!paperDoc) {
    return { paper: null, questions: [] };
  }

  return {
    paper: {
      ...paperDoc,
      _id: paperDoc._id.toString(),
      subject_id: paperDoc.subject_id.toString(),
      uploaded_by: paperDoc.uploaded_by ? paperDoc.uploaded_by.toString() : undefined,
      contribution_id: paperDoc.contribution_id ? paperDoc.contribution_id.toString() : null,
    },
    questions: questionDocs.map((q: any) => ({
      ...q,
      _id: q._id.toString(),
      paper_id: q.paper_id.toString(),
      subject_id: q.subject_id.toString(),
      question_group_id: q.question_group_id ? q.question_group_id.toString() : null,
      or_pair_id: q.or_pair_id ? q.or_pair_id.toString() : null,
      solution_id: q.solution_id ? q.solution_id.toString() : null,
    })),
  };
}

export async function getAllQuestionsForSubject(subjectId: string) {
  cacheLife('max');
  cacheTag(`subject-questions-${subjectId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(subjectId)) {
    return [];
  }

  const questionDocs = await Question.find({ subject_id: subjectId, is_active: true }).lean();

  return questionDocs.map((q: any) => ({
    ...q,
    _id: q._id.toString(),
    paper_id: q.paper_id.toString(),
    subject_id: q.subject_id.toString(),
    question_group_id: q.question_group_id ? q.question_group_id.toString() : null,
    or_pair_id: q.or_pair_id ? q.or_pair_id.toString() : null,
    solution_id: q.solution_id ? q.solution_id.toString() : null,
  }));
}

export async function getSubjectQuestionsWithPaperMeta(subjectId: string) {
  cacheLife('max');
  cacheTag(`subject-questions-meta-${subjectId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(subjectId)) {
    return [];
  }

  const [papers, questions] = await Promise.all([
    Paper.find({ subject_id: subjectId, is_active: true }).lean(),
    Question.find({ subject_id: subjectId, is_active: true }).lean()
  ]);

  const paperMap = new Map();
  for (const p of papers) {
    paperMap.set(p._id.toString(), p);
  }

  const validQuestions = questions.filter((q: any) => paperMap.has(q.paper_id.toString()));

  return validQuestions.map((q: any) => {
    const paper = paperMap.get(q.paper_id.toString());
    return {
      ...q,
      _id: q._id.toString(),
      paper_id: q.paper_id.toString(),
      subject_id: q.subject_id.toString(),
      question_group_id: q.question_group_id ? q.question_group_id.toString() : null,
      or_pair_id: q.or_pair_id ? q.or_pair_id.toString() : null,
      solution_id: q.solution_id ? q.solution_id.toString() : null,
      paper: {
        ...paper,
        _id: paper._id.toString(),
        subject_id: paper.subject_id.toString(),
        uploaded_by: paper.uploaded_by ? paper.uploaded_by.toString() : undefined,
        contribution_id: paper.contribution_id ? paper.contribution_id.toString() : null,
      }
    };
  });
}

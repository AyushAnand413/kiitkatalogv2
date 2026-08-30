'use cache';
import { cacheLife, cacheTag } from 'next/cache';
import { Types } from 'mongoose';
import dbConnect from '@/lib/mongodb';
import { Semester } from '@/models';

export async function getSemesters() {
  cacheLife('max');
  cacheTag('semesters');

  await dbConnect();
  
  const semesters = await Semester.find({
    is_active: true,
  })
    .sort({
      semester_number: 1,
    })
    .lean();

  // Convert ObjectIds to strings to avoid serialization issues
  return semesters.map(s => ({
    ...s,
    _id: s._id.toString(),
    subject_ids: s.subject_ids ? s.subject_ids.map((id: any) => id.toString()) : []
  }));
}

export async function getSubjectsForSemester(semesterId: string) {
  cacheLife('max');
  cacheTag(`semester-${semesterId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(semesterId)) {
    return [];
  }

  const result = await Semester.aggregate([
    { $match: { _id: new Types.ObjectId(semesterId) } },
    {
      $lookup: {
        from: 'subjects',
        let: { subjectIds: '$subject_ids' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $in: ['$_id', '$$subjectIds'] },
                  { $eq: ['$is_active', true] },
                ],
              },
            },
          },
          {
            $addFields: {
              __order: { $indexOfArray: ['$$subjectIds', '$_id'] },
            },
          },
          { $sort: { __order: 1 } },
          {
            $lookup: {
              from: 'papers',
              let: { subjectId: '$_id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$subject_id', '$$subjectId'] },
                        { $eq: ['$is_active', true] },
                      ],
                    },
                  },
                },
                {
                  $group: {
                    _id: null,
                    paperCount: { $sum: 1 },
                    minYear: { $min: '$year' },
                    maxYear: { $max: '$year' },
                    examTypes: { $addToSet: '$exam_type' },
                  },
                },
              ],
              as: 'paperStats',
            },
          },
          {
            $addFields: {
              paperStats: {
                $ifNull: [
                  { $arrayElemAt: ['$paperStats', 0] },
                  {
                    paperCount: 0,
                    minYear: null,
                    maxYear: null,
                    examTypes: [],
                  },
                ],
              },
            },
          },
          {
            $project: {
              subjectId: '$_id',
              adminName: '$admin_name',
              name: '$display_name',
              paperCount: '$paperStats.paperCount',
              minYear: '$paperStats.minYear',
              maxYear: '$paperStats.maxYear',
              examTypes: '$paperStats.examTypes',
            },
          },
        ],
        as: 'subjects',
      },
    },
    { $project: { subjects: 1 } },
  ]);

  if (!result.length || !result[0].subjects) {
    return [];
  }

  return result[0].subjects.map((sub: any) => ({
    ...sub,
    subjectId: sub.subjectId.toString(),
  }));
}

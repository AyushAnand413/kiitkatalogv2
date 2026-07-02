import { NextResponse } from 'next/server';
import { Types } from 'mongoose';

import dbConnect from '@/lib/mongodb';

import { Semester } from '@/models';

export async function GET(
  request: Request,
  { params }: {
    params: Promise<{
      semesterId: string;
    }>;
  }
) {
  try {
    await dbConnect();

    const { semesterId } = await params;

    if (!Types.ObjectId.isValid(semesterId)) {
      return NextResponse.json(
        { success: false, message: 'Invalid semester ID' },
        { status: 400 }
      );
    }

    // ── Single aggregation: semester → subjects → papers summary ──────────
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

    if (!result.length) {
      return NextResponse.json(
        { success: false, message: 'Semester not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result[0].subjects,
    });

  } catch (error: any) {
    console.error(
      'GET /api/semesters/[semesterId]/subjects error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch semester subjects',
      },
      {
        status: 500,
      }
    );
  }
}
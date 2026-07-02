import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Paper } from '@/models';

/**
 * GET /api/admin/papers/manage
 * 
 * Returns full paper details for the admin papers management page.
 * This endpoint provides all paper fields needed for editing, filtering, and deactivation.
 */
export async function GET(request: NextRequest) {
    try {
        const { error } = await verifyAdminAuth(request);
        if (error) return error;

        await dbConnect();

        const papers = await Paper.find()
            .populate('subject_id', '_id admin_name display_name')
            .sort({ createdAt: -1 })
            .lean();

        // Transform to match frontend PaperItem interface
        const data = papers.map((p: any) => ({
            _id: String(p._id),
            display_name: p.display_name || '',
            subject_name_on_paper: p.subject_name_on_paper || '',
            subject_code_on_paper: p.subject_code_on_paper || '',
            year: p.year,
            exam_type: p.exam_type || '',
            parse_status: p.parse_status || 'pending',
            parse_error: p.parse_error || '',
            is_active: p.is_active ?? true,
            createdAt: p.createdAt?.toISOString?.() ?? String(p.createdAt ?? ''),
            subject_id: p.subject_id ? {
                _id: String(p.subject_id._id),
                admin_name: p.subject_id.admin_name || '',
                display_name: p.subject_id.display_name || ''
            } : null
        }));

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error('Error fetching papers for management:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch papers' },
            { status: 500 }
        );
    }
}

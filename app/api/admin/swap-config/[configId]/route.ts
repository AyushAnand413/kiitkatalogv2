import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { SwapSectionConfig } from '@/models';

// ============================================================
// DELETE /api/admin/swap-config/[configId]
// Remove a branch+semester config entry
// ============================================================
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ configId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const { configId } = await params;

    if (!configId) {
      return NextResponse.json(
        { success: false, message: 'configId is required' },
        { status: 400 }
      );
    }

    await dbConnect();

    const result = await SwapSectionConfig.findByIdAndDelete(configId);

    if (!result) {
      return NextResponse.json(
        { success: false, message: 'Config not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Config for ${result.branch} ${result.semester} deleted`,
    });
  } catch (error) {
    console.error('DELETE /api/admin/swap-config/[configId] error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete config' },
      { status: 500 }
    );
  }
}

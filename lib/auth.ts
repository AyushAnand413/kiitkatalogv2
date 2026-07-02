import { auth } from '@/auth';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Verify that the request is from an authenticated admin user
 * @returns { session, error } - session object if valid, error response if not
 */
export async function verifyAdminAuth(_request?: NextRequest) {
  try {
    const session = await auth();
    const allowedRoles = ['admin', 'superadmin', 'moderator'];

    if (
      !session?.user ||
      session.user.userType !== 'admin' ||
      !allowedRoles.includes(session.user.role)
    ) {
      return {
        session: null,
        error: NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        ),
      };
    }

    return {
      session,
      error: null,
    };
  } catch (error) {
    return {
      session: null,
      error: NextResponse.json(
        { error: 'Authentication error' },
        { status: 500 }
      ),
    };
  }
}

export async function verifyUserAuth() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return {
        session: null,
        error: NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        ),
      };
    }

    return {
      session,
      error: null,
    };
  } catch (error) {
    return {
      session: null,
      error: NextResponse.json(
        { error: 'Authentication error' },
        { status: 500 }
      ),
    };
  }
}


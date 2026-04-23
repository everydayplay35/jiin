import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Disables the board (comments, visitors, votes) when DISABLE_BOARD=true.
 *
 * Rationale: on Vercel the serverless filesystem is ephemeral, so a SQLite
 * board DB would silently lose writes. Easier to turn the feature off in
 * production than to pretend it works.
 */
const BOARD_PATH_PREFIXES = ['/api/board', '/board'];

export function middleware(request: NextRequest) {
  const disabled = process.env.DISABLE_BOARD === 'true';
  if (!disabled) return NextResponse.next();

  const { pathname } = request.nextUrl;
  const hit = BOARD_PATH_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!hit) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'board_disabled', message: '게시판은 배포 환경에서 비활성화되어 있습니다.' },
      { status: 503 },
    );
  }

  // UI route: redirect to home with a note.
  const url = request.nextUrl.clone();
  url.pathname = '/';
  url.searchParams.set('board', 'disabled');
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/api/board/:path*', '/board/:path*'],
};

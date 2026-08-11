import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const ROLE_REDIRECTS: Record<string, string> = {
  super_admin: '/super-admin/dashboard',
  admin: '/admin/dashboard',
  mentor: '/mentor/dashboard',
  employee: '/employee/dashboard',
};

const PROTECTED_PREFIXES = ['/admin', '/employee', '/mentor', '/super-admin'];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  // Check if path needs protection
  const isProtected = PROTECTED_PREFIXES.some((p) => path.startsWith(p));

  // Not authenticated + trying to access protected route
  if (!user && isProtected) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', path);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user trying to access login
  if (user && (path === '/login' || path === '/')) {
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userData?.role) {
      const redirectTo = ROLE_REDIRECTS[userData.role] || '/employee/dashboard';
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
  }

  // Role-based access control
  if (user && isProtected) {
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const role = userData.role;

    // Check role matches path
    if (path.startsWith('/admin') && role !== 'admin' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(ROLE_REDIRECTS[role] || '/login', request.url));
    }
    if (path.startsWith('/super-admin') && role !== 'super_admin') {
      return NextResponse.redirect(new URL(ROLE_REDIRECTS[role] || '/login', request.url));
    }
    if (path.startsWith('/mentor') && role !== 'mentor' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(ROLE_REDIRECTS[role] || '/login', request.url));
    }
    if (path.startsWith('/employee') && role !== 'employee' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(ROLE_REDIRECTS[role] || '/login', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

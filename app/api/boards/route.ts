// API routes for board operations
import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from "@/lib/prisma";
import { createGuestUser, getGuestIdFromCookie } from "@/lib/guest";

async function createSupabaseServer() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options })
        },
      },
    }
  )
}

// GET /api/boards - List all boards for current user
export async function GET(req: NextRequest) {
  try {
    const supabase = await createSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    let userId = user?.id;

    // Handle guest users
    if (!userId) {
      const guestId = getGuestIdFromCookie(req.headers.get("cookie") || "");
      if (guestId) {
        userId = guestId;
      } else {
        return NextResponse.json({ boards: [] });
      }
    }

    // Sync Supabase user to our database if authenticated
    if (user && user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!existingUser) {
        await prisma.user.create({
          data: {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.name || user.email.split('@')[0],
            isGuest: false,
          },
        });
      }
    }

    const boards = await prisma.board.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ boards });
  } catch (error) {
    console.error("GET /api/boards error:", error);
    return NextResponse.json(
      { error: "Failed to fetch boards" },
      { status: 500 }
    );
  }
}

// POST /api/boards - Create a new board
export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    let userId = user?.id;
    let isNewGuest = false;

    // Sync Supabase user to our database if authenticated
    if (user && user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!existingUser) {
        await prisma.user.create({
          data: {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.name || user.email.split('@')[0],
            isGuest: false,
          },
        });
      }
      userId = user.id;
    }

    // Handle guest users
    if (!userId) {
      const guestId = getGuestIdFromCookie(req.headers.get("cookie") || "");
      if (guestId) {
        // Verify the guest user exists in the database
        const existingUser = await prisma.user.findUnique({
          where: { id: guestId },
        });
        if (existingUser) {
          userId = guestId;
        } else {
          // Guest cookie exists but user doesn't, create new guest
          const guestUser = await createGuestUser();
          userId = guestUser.id;
          isNewGuest = true;
        }
      } else {
        // No guest cookie, create new guest user
        const guestUser = await createGuestUser();
        userId = guestUser.id;
        isNewGuest = true;
      }
    }

    // Parse request body safely
    let title = "Untitled Board";
    try {
      const body = await req.json();
      if (body.title) {
        title = body.title;
      }
    } catch (e) {
      // If JSON parsing fails, use default title
      console.log("No body or invalid JSON, using default title");
    }

    // Create the board
    const board = await prisma.board.create({
      data: {
        title,
        ownerId: userId,
        content: {},
      },
    });

    const response = NextResponse.json({ board }, { status: 201 });

    // Set guest cookie if this is a new guest
    if (isNewGuest) {
      response.cookies.set("guestId", userId, {
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 365, // 1 year
        sameSite: "lax",
      });
    }

    return response;
  } catch (error) {
    console.error("POST /api/boards error:", error);
    // Log more details for debugging
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    return NextResponse.json(
      { error: "Failed to create board", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

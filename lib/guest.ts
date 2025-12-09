// Guest user utilities
import { nanoid } from "nanoid";
import { prisma } from "./prisma";

export async function createGuestUser() {
  const guestId = nanoid(10);
  const user = await prisma.user.create({
    data: {
      id: `guest_${guestId}`,
      name: `Guest-${guestId}`,
      isGuest: true,
    },
  });
  return user;
}

export function getGuestIdFromCookie(cookies: string): string | null {
  const match = cookies.match(/guestId=([^;]+)/);
  return match ? match[1] : null;
}

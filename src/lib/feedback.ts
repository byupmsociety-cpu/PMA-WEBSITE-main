import { supabase } from "@/integrations/supabase/client";

// The feedback form is public, so it carries two cheap bot checks. A filled
// honeypot field or a submit faster than a person could read the form means the
// submission is dropped without telling the sender.
export const MIN_FEEDBACK_FILL_MS = 3000;

export function looksLikeBot({ honeypot, mountedAt }: { honeypot: string; mountedAt: number }) {
  return honeypot.trim() !== "" || Date.now() - mountedAt < MIN_FEEDBACK_FILL_MS;
}

export async function submitRating({
  rating,
  message,
  page,
  profileId,
}: {
  rating: number;
  message: string;
  page: string;
  profileId?: string;
}) {
  const { error } = await supabase.from("user_feedback").insert({
    type: "rating",
    rating,
    message: message.trim().slice(0, 2000),
    page,
    user_id: profileId ?? null,
  });
  if (error) throw error;
}

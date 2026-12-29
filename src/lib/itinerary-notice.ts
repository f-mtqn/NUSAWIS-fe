const KEY = "itinerary-notice";

export function leaveItineraryNotice(message: string) {
  try {
    sessionStorage.setItem(KEY, message);
  } catch {
  }
}

export function takeItineraryNotice() {
  try {
    const message = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return message;
  } catch {
    return null;
  }
}

const notesKey = (itineraryId: string) => `itinerary-notes:${itineraryId}`;

export function leaveItineraryNotes(itineraryId: string, notes: string[]) {
  try {
    sessionStorage.setItem(notesKey(itineraryId), JSON.stringify(notes));
  } catch {
  }
}

export function takeItineraryNotes(itineraryId: string): string[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(notesKey(itineraryId)) ?? "[]");
    sessionStorage.removeItem(notesKey(itineraryId));
    return Array.isArray(parsed) ? parsed.filter((note): note is string => typeof note === "string") : [];
  } catch {
    return [];
  }
}

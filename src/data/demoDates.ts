/**
 * Sample dates are counted from today, so the demo never goes stale:
 * upcoming events stay ahead and past events stay recent.
 */

/** Today shifted by some days, as YYYY-MM-DD in the user's own time zone */
export const day = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('en-CA');
};

/** The same day written out, for sentences: "November 20, 2026" */
export const longDay = (offset: number) =>
  new Date(`${day(offset)}T12:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** How far each past sample event is from today, shared by events, summaries and newsletters */
export const past = {
  summit: -7,
  hackathon: -12,
  sportsDay: -20,
  photoWalk: -40,
  mlWorkshop: -60,
  roboticsWorkshop: -75,
  culturalFest: -95,
  webBootcamp: -110,
};

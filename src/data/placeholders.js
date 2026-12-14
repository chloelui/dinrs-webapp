// temp placeholder data for posting/messaging
export function getDummyPosts(student) {
  const hall = student.halls?.[0] ?? "the dining hall";
  const food = (student.foods?.[0] ?? "dinner").toLowerCase();

  return [
    {
      id: `${student.id}-post-1`,
      postedAt: "2 days ago",
      text: `Anyone want to grab ${food} at ${hall} this week?`,
    },
    {
      id: `${student.id}-post-2`,
      postedAt: "1 week ago",
      text: `Hot take: ${hall} is underrated. Come prove me wrong.`,
    },
    {
      id: `${student.id}-post-3`,
      postedAt: "3 weeks ago",
      text: `Looking for ${food} recommendations on campus. Drop your favorites!`,
    },
  ];
}
// students who share most dining halls + foods with `profile`
export function findSimilarStudents(profile, students, excludeIds = [], limit = 3) {
  const myFoods = (profile.foods ?? []).map((f) => f.toLowerCase());
  const myHalls = profile.halls ?? [];

  return students
    .filter((s) => s.id !== profile.id && !excludeIds.includes(s.id))
    .map((s) => {
      const sharedHalls = (s.halls ?? []).filter((h) => myHalls.includes(h)).length;
      const sharedFoods = (s.foods ?? []).filter((f) => myFoods.includes(f.toLowerCase())).length;
      return { student: s, score: sharedHalls + sharedFoods };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.student);
}
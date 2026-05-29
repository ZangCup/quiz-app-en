export function calculatePoints(
  basePoints: number,
  isCorrect: boolean,
  answerTimeMs: number,
  totalTimeMs: number
): number {
  if (!isCorrect) return 0;
  const timeBonus = Math.floor(basePoints * 0.5 * (1 - answerTimeMs / totalTimeMs));
  return basePoints + Math.max(0, timeBonus);
}

export function checkAnswer(
  correctOptionIds: string[],
  selectedOptions: string[],
  isMulti: boolean
): boolean {
  if (isMulti) {
    const sortedCorrect = [...correctOptionIds].sort().join(',');
    const sortedSelected = [...selectedOptions].sort().join(',');
    return sortedCorrect === sortedSelected;
  }
  return correctOptionIds.length === 1 && correctOptionIds[0] === selectedOptions[0];
}

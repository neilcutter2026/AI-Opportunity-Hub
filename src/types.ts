/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UseCase {
  id: string;
  title: string;
  department: string;
  description: string;
  expectedImpact?: string;
  suggestedTools?: string;
  reach: number; // 1-5
  impact: number; // 1-5
  feasibility: number; // 1-5
  isCustom?: boolean;
}

export type StrategicState = 'PURSUE' | 'PILOT' | 'REFINE' | 'PARK';

export interface UseCaseWithMetrics extends UseCase {
  priorityScore: number;
  recommendation: StrategicState;
}

export function calculatePriorityScore(reach: number, impact: number, feasibility: number): number {
  // Formula: ((Reach + (2 * Impact) + (2 * Feasibility)) / 25) * 100%
  const score = ((reach + (2 * impact) + (2 * feasibility)) / 25) * 100;
  return Math.round(score);
}

export function getRecommendation(impact: number, feasibility: number): StrategicState {
  if (impact <= 2) {
    return 'PARK';
  }
  
  if (feasibility >= 4 && impact >= 4) {
    return 'PURSUE';
  }
  
  if (feasibility >= 3 && impact >= 3) {
    return 'PILOT';
  }
  
  if (impact >= 4 && feasibility <= 2) {
    return 'REFINE';
  }
  
  // Fallbacks for intermediate scores
  if (feasibility >= 3) {
    return 'PILOT';
  }
  return 'REFINE';
}

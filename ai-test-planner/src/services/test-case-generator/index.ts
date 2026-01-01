import { Requirement } from '../../types';
import { TestCase } from '../../types';
import { generatePositiveTestCases } from './positive-cases';
import { generateNegativeTestCases } from './negative-cases';
import { generateEdgeCases } from './edge-cases';

export * from './positive-cases';
export * from './negative-cases';
export * from './edge-cases';

export function generateTestCases(requirements: Requirement[]): {
    positive: TestCase[];
    negative: TestCase[];
    edge: TestCase[];
    all: TestCase[];
} {
    const positive = generatePositiveTestCases(requirements);
    const negative = generateNegativeTestCases(requirements);
    const edge = generateEdgeCases(requirements);
    const all = [...positive, ...negative, ...edge];

    return {
        positive,
        negative,
        edge,
        all
    };
}
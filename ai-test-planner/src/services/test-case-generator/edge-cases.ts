import { Requirement } from '../../types';
import { TestCase } from '../../types';

export function generateEdgeCases(requirements: Requirement[]): TestCase[] {
    const edgeCases: TestCase[] = [];

    requirements.forEach((requirement, index) => {
        edgeCases.push({
            id: `TC-EDGE-${index + 1}`,
            requirementId: requirement.id,
            description: `Verify edge case scenarios for ${requirement.title} - test boundary conditions, limits, and extreme values`,
            expectedResult: `The system should handle edge cases gracefully for ${requirement.title} without crashing or producing unexpected results.`,
            status: 'not executed'
        });
    });

    return edgeCases;
}
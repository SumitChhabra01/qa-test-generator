import { Requirement } from '../../types';
import { TestCase } from '../../types';

export const generateNegativeTestCases = (requirements: Requirement[]): TestCase[] => {
    const negativeTestCases: TestCase[] = [];

    requirements.forEach((req, index) => {
        negativeTestCases.push({
            id: `TC-NEG-${index + 1}`,
            requirementId: req.id,
            description: `Verify that the system properly handles invalid inputs or error conditions for ${req.title}`,
            expectedResult: `The system should return appropriate error messages or reject invalid inputs for ${req.title}.`,
            status: 'not executed'
        });
    });

    return negativeTestCases;
};
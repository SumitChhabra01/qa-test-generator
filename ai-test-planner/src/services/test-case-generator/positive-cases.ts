import { Requirement } from '../../types';
import { TestCase } from '../../types';

export const generatePositiveTestCases = (requirements: Requirement[]): TestCase[] => {
    const testCases: TestCase[] = [];

    requirements.forEach((req, index) => {
        testCases.push({
            id: `TC-POS-${index + 1}`,
            requirementId: req.id,
            description: `Verify that ${req.title} works as expected. ${req.description}`,
            expectedResult: `The system should successfully handle ${req.title} according to the requirement specification.`,
            status: 'not executed'
        });
    });

    return testCases;
};
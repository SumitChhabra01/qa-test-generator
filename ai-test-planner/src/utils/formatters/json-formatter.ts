import { TestCase } from '../../types';

/**
 * Formats test cases to JSON string
 * @param testCases - Array of test cases to format
 * @returns JSON string representation of test cases
 */
export const formatTestCasesToJson = (testCases: TestCase[]): string => {
    if (!Array.isArray(testCases)) {
        throw new Error('Test cases must be an array');
    }
    return JSON.stringify(testCases, null, 2);
};

/**
 * Formats a single test case to a plain object
 * @param testCase - Test case to format
 * @returns Formatted test case object
 */
export const formatTestCase = (testCase: TestCase) => {
    if (!testCase || typeof testCase !== 'object') {
        throw new Error('Invalid test case provided');
    }
    return {
        id: testCase.id,
        description: testCase.description,
        expectedResult: testCase.expectedResult,
        actualResult: testCase.actualResult,
        status: testCase.status,
    };
};
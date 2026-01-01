import { Requirement } from '../types';
import { generateTestCases } from './test-case-generator';

export interface TestPlan {
    title: string;
    description: string;
    teamSize: number;
    requirements: Requirement[];
    testCases: {
        positive: any[];
        negative: any[];
        edge: any[];
        all: any[];
    };
    createdAt: string;
}

export function generateTestPlan(requirements: Requirement[], teamSize: number = 1): TestPlan {
    const testCases = generateTestCases(requirements);

    return {
        title: 'Test Plan for Project',
        description: 'This test plan outlines the testing strategy and test cases based on the provided requirements.',
        teamSize,
        requirements,
        testCases,
        createdAt: new Date().toISOString()
    };
}
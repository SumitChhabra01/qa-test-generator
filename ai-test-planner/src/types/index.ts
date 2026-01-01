export interface Requirement {
    id: string;
    title: string;
    description: string;
    attachments?: string[];
}

export interface TestCase {
    id: string;
    requirementId: string;
    description: string;
    expectedResult: string;
    actualResult?: string;
    status?: 'pass' | 'fail' | 'not executed';
}

export interface TestPlan {
    id: string;
    name: string;
    description: string;
    teamSize: number;
    testCases: TestCase[];
}

export interface UserStory {
    id: string;
    title: string;
    description: string;
    acceptanceCriteria: string[];
}
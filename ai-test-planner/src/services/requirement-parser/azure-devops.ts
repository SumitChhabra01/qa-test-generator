import axios, { AxiosError } from 'axios';
import { Requirement } from '../../types';

const AZURE_DEVOPS_URL = process.env.AZURE_DEVOPS_URL || 'https://dev.azure.com/{organization}/{project}/_apis/wit/workitems';
const PERSONAL_ACCESS_TOKEN = process.env.AZURE_DEVOPS_PAT;

if (!PERSONAL_ACCESS_TOKEN || PERSONAL_ACCESS_TOKEN === 'your_personal_access_token') {
    console.warn('Warning: AZURE_DEVOPS_PAT environment variable is not set or is using default value');
}

/**
 * Validates input parameters for Azure DevOps API calls
 */
function validateInputs(organization: string, project: string, teamSize: number): void {
    if (!organization || typeof organization !== 'string' || organization.trim().length === 0) {
        throw new Error('Organization name is required and must be a non-empty string');
    }

    if (!project || typeof project !== 'string' || project.trim().length === 0) {
        throw new Error('Project name is required and must be a non-empty string');
    }

    if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 1000) {
        throw new Error('Team size must be an integer between 1 and 1000');
    }

    // Sanitize inputs to prevent injection
    if (!/^[a-zA-Z0-9_-]+$/.test(organization)) {
        throw new Error('Organization name contains invalid characters');
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(project)) {
        throw new Error('Project name contains invalid characters');
    }
}

/**
 * Fetches user stories from Azure DevOps
 * @param organization - Azure DevOps organization name
 * @param project - Azure DevOps project name
 * @param teamSize - Maximum number of user stories to fetch
 * @returns Array of user story objects
 * @throws Error if fetch fails or inputs are invalid
 */
export const fetchUserStories = async (organization: string, project: string, teamSize: number): Promise<any[]> => {
    validateInputs(organization, project, teamSize);

    if (!PERSONAL_ACCESS_TOKEN || PERSONAL_ACCESS_TOKEN === 'your_personal_access_token') {
        throw new Error('Azure DevOps Personal Access Token is not configured. Please set AZURE_DEVOPS_PAT environment variable.');
    }

    const url = AZURE_DEVOPS_URL
        .replace('{organization}', organization)
        .replace('{project}', project);
    
    const config = {
        headers: {
            'Authorization': `Basic ${Buffer.from(`:${PERSONAL_ACCESS_TOKEN}`).toString('base64')}`,
            'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
    };

    try {
        const response = await axios.get(`${url}?$top=${teamSize}`, config);
        
        if (!response.data || !Array.isArray(response.data.value)) {
            return [];
        }

        return response.data.value;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;
            if (axiosError.response) {
                // Server responded with error status
                const status = axiosError.response.status;
                if (status === 401 || status === 403) {
                    throw new Error('Authentication failed. Please check your Azure DevOps Personal Access Token.');
                } else if (status === 404) {
                    throw new Error(`Azure DevOps project or organization not found: ${organization}/${project}`);
                } else {
                    throw new Error(`Azure DevOps API error: ${status} ${axiosError.response.statusText}`);
                }
            } else if (axiosError.request) {
                // Request was made but no response received
                throw new Error('No response from Azure DevOps API. Please check your network connection.');
            } else {
                // Error setting up the request
                throw new Error(`Failed to make request to Azure DevOps: ${axiosError.message}`);
            }
        }
        
        console.error('Error fetching user stories from Azure DevOps:', error);
        throw new Error('Failed to fetch user stories from Azure DevOps');
    }
};

export const parseRequirementsFromUserStories = (userStories: any[]): Requirement[] => {
    return userStories.map((story, index) => ({
        id: story.id || `REQ-${index + 1}`,
        title: story.fields?.['System.Title'] || `User Story ${index + 1}`,
        description: story.fields?.['System.Description'] || '',
        attachments: []
    }));
};
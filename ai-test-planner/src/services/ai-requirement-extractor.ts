import axios from 'axios';
import { Requirement } from '../types';

interface AIExtractionOptions {
    apiKey?: string;
    apiUrl?: string;
    model?: string;
    provider?: 'openai' | 'google';
}

/**
 * Extracts requirements from document text using AI (Google Gemini or OpenAI)
 * Falls back to simple extraction if AI is not configured
 */
export async function extractRequirementsWithAI(
    documentText: string,
    options: AIExtractionOptions = {}
): Promise<Requirement[]> {
    // Check for Google API key first, then OpenAI
    const googleApiKey = options.apiKey || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const provider = options.provider || (process.env.AI_PROVIDER as 'openai' | 'google') || 
                     (googleApiKey ? 'google' : openaiApiKey ? 'openai' : undefined);

    console.log(`[AI Extractor] Google API Key found: ${!!googleApiKey}`);
    console.log(`[AI Extractor] OpenAI API Key found: ${!!openaiApiKey}`);
    console.log(`[AI Extractor] Provider: ${provider || 'none'}`);

    // If no API key, use fallback extraction
    if (!googleApiKey && !openaiApiKey) {
        console.warn('[AI Extractor] No AI API key found (GOOGLE_API_KEY or OPENAI_API_KEY). Using fallback requirement extraction.');
        return extractRequirementsFallback(documentText);
    }

    // Use Google Gemini API if Google key is available
    if (provider === 'google' && googleApiKey) {
        return extractWithGoogleGemini(documentText, googleApiKey, options);
    }

    // Use OpenAI API if OpenAI key is available
    if ((provider === 'openai' || !provider) && openaiApiKey) {
        return extractWithOpenAI(documentText, openaiApiKey, options);
    }

    // Fallback if provider doesn't match available keys
    console.warn('No matching API key found for selected provider. Using fallback requirement extraction.');
    return extractRequirementsFallback(documentText);
}

/**
 * Extracts requirements using Google Gemini API
 */
async function extractWithGoogleGemini(
    documentText: string,
    apiKey: string,
    options: AIExtractionOptions
): Promise<Requirement[]> {
    const model = options.model || process.env.GOOGLE_MODEL || 'gemini-pro';
    const baseUrl = options.apiUrl || process.env.GOOGLE_API_URL || 
                   'https://generativelanguage.googleapis.com/v1beta';
    const apiUrl = `${baseUrl}/models/${model}:generateContent?key=${apiKey}`;

    console.log(`[AI Extractor] Using Google Gemini API with model: ${model}`);
    console.log(`[AI Extractor] Document text length: ${documentText.length} characters`);

    try {
        const prompt = `You are an expert business analyst. Your task is to carefully read and understand the following Business Requirements Document (BRD), then extract ONLY the functional requirements for the application.

IMPORTANT INSTRUCTIONS:
1. First, thoroughly read and understand the entire document structure, context, and purpose.
2. Identify and extract ONLY functional requirements - these describe what the system/application should DO.
3. EXCLUDE non-functional requirements (performance, security, scalability, etc.), compliance requirements, and integration requirements unless they specify application functionality.
4. Focus on user-facing features, business processes, and application behaviors.
5. Each requirement must be a distinct, testable feature or function of the application.

Return the requirements strictly in the JSON format below. 
Do not add any additional explanation, commentary, or text outside the JSON.

JSON Format:
{
  "requirements": [
    {
      "title": "Requirement title",
      "description": "Full requirement description"
    }
  ]
}

Extraction Guidelines:
- Read the document carefully to understand the business context and application scope.
- Extract only functional requirements that describe application features, user actions, or system behaviors.
- Each requirement title must be concise (max 100 characters) and clearly describe the feature.
- Each requirement description must fully explain what the application should do, including:
  * Who can perform the action (user role, if specified)
  * What action or feature is required
  * When or under what conditions it should work
  * Expected behavior or outcome
- Use clear, domain-appropriate terminology from the document.
- Group related functionality into single requirements when they represent one cohesive feature.
- Ensure each requirement is atomic (can be tested independently) and testable.
- Do NOT include:
  * Technical implementation details
  * Infrastructure requirements
  * Performance metrics
  * Security policies (unless they define application functionality)
  * Compliance statements (unless they define application features)

Document text:
<<<
${documentText.substring(0, 30000)}
>>>`; // Increased limit for better document understanding

        const response = await axios.post(
            apiUrl,
            {
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 2000,
                }
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000
            }
        );

        const content = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!content) {
            console.error('[AI Extractor] Google Gemini API response:', JSON.stringify(response.data, null, 2));
            throw new Error('No response from Google Gemini API');
        }

        console.log(`[AI Extractor] Google Gemini response received, length: ${content.length} characters`);

        // Parse the JSON response
        let parsedData;
        try {
            parsedData = JSON.parse(content);
        } catch (parseError) {
            // Try to extract JSON from markdown code blocks
            const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
            if (jsonMatch) {
                parsedData = JSON.parse(jsonMatch[1]);
            } else {
                // Try to find JSON object in the response
                const jsonObjectMatch = content.match(/\{[\s\S]*\}/);
                if (jsonObjectMatch) {
                    parsedData = JSON.parse(jsonObjectMatch[0]);
                } else {
                    throw new Error('Failed to parse Google Gemini response as JSON');
                }
            }
        }

        // Extract requirements array - handle both formats
        let requirementsArray;
        if (parsedData.requirements && Array.isArray(parsedData.requirements)) {
            requirementsArray = parsedData.requirements;
        } else if (Array.isArray(parsedData)) {
            requirementsArray = parsedData;
        } else {
            throw new Error('Google Gemini response does not contain a requirements array');
        }

        // Convert to Requirement objects
        const requirements: Requirement[] = requirementsArray.map((req: any, index: number) => ({
            id: `REQ-${index + 1}`,
            title: req.title || `Requirement ${index + 1}`,
            description: req.description || req.title || '',
            attachments: []
        }));

        if (requirements.length === 0) {
            console.warn('Google Gemini returned no requirements, using fallback');
            return extractRequirementsFallback(documentText);
        }

        console.log(`[AI Extractor] Successfully extracted ${requirements.length} requirements using Google Gemini`);
        return requirements;
    } catch (error) {
        console.error('[AI Extractor] Error extracting requirements with Google Gemini:', error);
        if (axios.isAxiosError(error)) {
            console.error('[AI Extractor] Response status:', error.response?.status);
            console.error('[AI Extractor] Response data:', error.response?.data);
        }
        console.log('[AI Extractor] Falling back to simple extraction');
        return extractRequirementsFallback(documentText);
    }
}

/**
 * Extracts requirements using OpenAI API
 */
async function extractWithOpenAI(
    documentText: string,
    apiKey: string,
    options: AIExtractionOptions
): Promise<Requirement[]> {
    const model = options.model || process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    const apiUrl = options.apiUrl || process.env.OPENAI_API_URL || 'https://api.openai.com/v1/chat/completions';

    try {
        const prompt = `Analyze the following document and extract all functional and non-functional requirements. 
For each requirement, provide:
1. A clear, concise title (max 100 characters)
2. A detailed description

Return the requirements as a JSON object with a "requirements" array with this structure:
{
  "requirements": [
    {
      "title": "Requirement title",
      "description": "Full requirement description"
    }
  ]
}

Document text:
${documentText.substring(0, 12000)}`; // Limit to avoid token limits

        const response = await axios.post(
            apiUrl,
            {
                model: model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert software requirements analyst. Extract requirements from documents and return them as a JSON array.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 2000,
                response_format: { type: 'json_object' }
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            }
        );

        const content = response.data.choices[0]?.message?.content;
        if (!content) {
            throw new Error('No response from OpenAI API');
        }

        // Parse the JSON response
        let parsedData;
        try {
            parsedData = JSON.parse(content);
        } catch (parseError) {
            // Try to extract JSON from markdown code blocks
            const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
            if (jsonMatch) {
                parsedData = JSON.parse(jsonMatch[1]);
            } else {
                // Try to find JSON object in the response
                const jsonObjectMatch = content.match(/\{[\s\S]*\}/);
                if (jsonObjectMatch) {
                    parsedData = JSON.parse(jsonObjectMatch[0]);
                } else {
                    throw new Error('Failed to parse OpenAI response as JSON');
                }
            }
        }

        // Extract requirements array - handle both formats
        let requirementsArray;
        if (parsedData.requirements && Array.isArray(parsedData.requirements)) {
            requirementsArray = parsedData.requirements;
        } else if (Array.isArray(parsedData)) {
            requirementsArray = parsedData;
        } else {
            throw new Error('OpenAI response does not contain a requirements array');
        }

        // Convert to Requirement objects
        const requirements: Requirement[] = requirementsArray.map((req: any, index: number) => ({
            id: `REQ-${index + 1}`,
            title: req.title || `Requirement ${index + 1}`,
            description: req.description || req.title || '',
            attachments: []
        }));

        if (requirements.length === 0) {
            console.warn('OpenAI returned no requirements, using fallback');
            return extractRequirementsFallback(documentText);
        }

        return requirements;
    } catch (error) {
        console.error('Error extracting requirements with OpenAI:', error);
        console.log('Falling back to simple extraction');
        return extractRequirementsFallback(documentText);
    }
}

/**
 * Fallback requirement extraction when AI is not available
 * Uses simple heuristics to identify requirements
 */
function extractRequirementsFallback(documentText: string): Requirement[] {
    const requirements: Requirement[] = [];
    const lines = documentText.split('\n');
    
    let currentRequirement = '';
    let requirementNumber = 1;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Skip empty lines
        if (!line) {
            if (currentRequirement) {
                // Save accumulated requirement
                requirements.push({
                    id: `REQ-${requirementNumber}`,
                    title: currentRequirement.substring(0, 100) || `Requirement ${requirementNumber}`,
                    description: currentRequirement,
                    attachments: []
                });
                requirementNumber++;
                currentRequirement = '';
            }
            continue;
        }

        // Check if line looks like a requirement (starts with number, bullet, or keyword)
        const isRequirementStart = /^(\d+[\.\)]|\*|\-|REQ|Requirement|The system|The application|Users? should|It shall|It must)/i.test(line);
        
        if (isRequirementStart && currentRequirement) {
            // Save previous requirement
            requirements.push({
                id: `REQ-${requirementNumber}`,
                title: currentRequirement.substring(0, 100) || `Requirement ${requirementNumber}`,
                description: currentRequirement,
                attachments: []
            });
            requirementNumber++;
            currentRequirement = line;
        } else if (isRequirementStart) {
            currentRequirement = line;
        } else if (currentRequirement && line.length > 10) {
            // Continue building current requirement
            currentRequirement += ' ' + line;
        }
    }

    // Add last requirement if exists
    if (currentRequirement) {
        requirements.push({
            id: `REQ-${requirementNumber}`,
            title: currentRequirement.substring(0, 100) || `Requirement ${requirementNumber}`,
            description: currentRequirement,
            attachments: []
        });
    }

    // If no requirements found with heuristics, split by paragraphs
    if (requirements.length === 0) {
        const paragraphs = documentText.split(/\n\s*\n/).filter(p => p.trim().length > 20);
        paragraphs.forEach((para, index) => {
            const trimmed = para.trim();
            if (trimmed) {
                requirements.push({
                    id: `REQ-${index + 1}`,
                    title: trimmed.substring(0, 100) || `Requirement ${index + 1}`,
                    description: trimmed,
                    attachments: []
                });
            }
        });
    }

    return requirements;
}

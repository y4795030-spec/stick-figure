import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { NicheInfo, CompetitorInfo, IdeaInfo, Scene, VisualEffect, SoundEffect, SEOData, ProjectData } from '../types';

// Helper to parse JSON safely from Gemini response, handling markdown wrappers.
const safeJsonParse = <T>(jsonString: string, fallback: T): T => {
    if (!jsonString) {
        return fallback;
    }
    try {
        const cleanJsonString = jsonString.replace(/^```json\s*|```$/g, '').trim();
        if (!cleanJsonString) return fallback;
        return JSON.parse(cleanJsonString) as T;
    } catch (e) {
        console.error("Failed to parse JSON:", e, "Raw string:", jsonString);
        return fallback;
    }
};

// Helper function to convert File to a Gemini-compatible format (base64).
const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

if (!process.env.API_KEY) {
    alert("API_KEY environment variable is not set. Please add it to your .env file or configure it on the server.");
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const textModel = "gemini-2.5-flash";
const imageGenerationModel = "imagen-4.0-generate-001";

// Generic function to call Gemini API with error handling.
const generateJson = async <T>(prompt: string, schema: any, fallback: T): Promise<T> => {
    try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        return safeJsonParse(response.text, fallback);
    } catch (error) {
        console.error("Gemini API call failed:", error);
        return fallback;
    }
};

const generateText = async (prompt: string, fallback: string): Promise<string> => {
     try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });
        if (response.text.trim()) {
            return response.text;
        }
        // Handle cases where response is empty or blocked
        const finishReason = response.candidates?.[0]?.finishReason;
        if (finishReason === "SAFETY") {
            return "فشل توليد المحتوى لأسباب تتعلق بالسلامة. حاول تعديل المدخلات لتكون أكثر حيادية.";
        }
        return fallback;
    } catch (error) {
        console.error("Gemini API text generation failed:", error);
        return fallback;
    }
}

/**
 * Searches for high-potential YouTube niches.
 */
export const searchNiches = async (country: string, competition: string): Promise<NicheInfo[]> => {
    let prompt = `You are an expert YouTube market analyst specializing in "YouTube Automation" (faceless) channels. Your task is to identify at least 20 high-potential, profitable niches for the target country "${country}". These niches must be suitable for creators who will only use stock footage from sites like Pexels and voice-overs, without showing their face. For each niche, provide: 1. A name in Arabic. 2. The original name in the country's local language. 3. A concise description. 4. An estimated RPM (Revenue Per Mille) ranked as 'مرتفع جدا', 'مرتفع', 'متوسط'. 5. The view potential ranked as 'ضخم', 'كبير', 'متوسط'. 6. A brief analysis of its potential for success in other countries. 7. The competition level ranked as 'منخفضة', 'متوسطة', 'عالية'. Rank the entire list from most to least promising based on a combination of high RPM and large view potential.`;

    if (competition !== 'any') {
        prompt += ` The user has requested to see only niches with a competition level of "${competition}". Filter your results accordingly.`;
    }
    
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                original_name: { type: Type.STRING },
                description: { type: Type.STRING },
                rpm: { type: Type.STRING },
                view_potential: { type: Type.STRING },
                cross_country_potential: { type: Type.STRING },
                competition_level: { type: Type.STRING },
            },
            required: ['name', 'description', 'rpm', 'view_potential', 'cross_country_potential', 'competition_level']
        }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Analyzes a user's niche idea.
 */
export const analyzeNicheIdea = async (idea: string, country: string): Promise<NicheInfo[]> => {
    const prompt = `You are an expert YouTube market analyst. The user has provided an idea for a YouTube niche.
    User's Niche Idea: "${idea}"
    Target Country: "${country}"

    Your task is to perform a deep analysis of this niche idea and return 1-3 concrete, actionable niche suggestions based on it. For each suggestion, provide:
    1. A name in Arabic based on the user's idea.
    2. The original name in the country's local language.
    3. A concise description of the niche, refining the user's idea.
    4. An estimated RPM (Revenue Per Mille) ranked as 'مرتفع جدا', 'مرتفع', 'متوسط'.
    5. The view potential ranked as 'ضخم', 'كبير', 'متوسط'.
    6. A brief analysis of its potential for success in other countries.
    7. The competition level ranked as 'منخفضة', 'متوسطة', 'عالية'.
    
    If the user's idea is too broad, provide more specific sub-niches. If it's very specific, validate it and provide slight variations. The goal is to give the user a professional evaluation of their idea in a structured format.`;

    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                original_name: { type: Type.STRING },
                description: { type: Type.STRING },
                rpm: { type: Type.STRING },
                view_potential: { type: Type.STRING },
                cross_country_potential: { type: Type.STRING },
                competition_level: { type: Type.STRING },
            },
            required: ['name', 'description', 'rpm', 'view_potential', 'cross_country_potential', 'competition_level']
        }
    };
    return generateJson(prompt, schema, []);
};


/**
 * Analyzes competitors in a given niche.
 */
export const analyzeCompetitors = async (niche: string): Promise<CompetitorInfo[]> => {
    const prompt = `Analyze the top competitors for a YouTube channel in the "${niche}" niche for an Arabic audience. Identify 3 successful videos or channel types. For each, provide a title, a summary of the content, a list of 3-4 key success factors (e.g., editing style, presentation, topic choice), and a list of their likely primary monetization strategies (e.g., AdSense, affiliate marketing, sponsorships, selling own products, merchandise).`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                success_factors: { type: Type.ARRAY, items: { type: Type.STRING } },
                monetization_strategies: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['title', 'summary', 'success_factors', 'monetization_strategies']
        }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Generates "golden" video ideas for a niche in a specific language.
 */
export const generateIdeas = async (niche: string, language: string): Promise<IdeaInfo[]> => {
    const prompt = `Generate 5 'golden' video ideas for a YouTube channel in the "${niche}" niche. The ideas must be tailored for an audience that speaks ${language}. For each idea, provide a compelling title in ${language} and a short reason in ${language} explaining why it's a golden idea (e.g., trending topic, high search volume, addresses a common problem).`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                reason: { type: Type.STRING }
            },
            required: ['title', 'reason']
        }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Writes a YouTube script from an idea in a specific language.
 */
export const writeScript = async (idea: string, duration: number, tone: string, style: string, language: string, template?: string): Promise<string> => {
    const templateContext = template ? `The video is a "${template}" format.` : '';
    const prompt = `You are a professional scriptwriter for YouTube. ${templateContext} Write a script for a video with the title "${idea}". The script should be approximately ${duration} seconds long. The tone should be "${tone}" and the style should be "${style}". The script must be in ${language}, engaging, and optimized for audience retention. Output only the script text.`;
    return generateText(prompt, `Failed to generate script in ${language}. Please try again.`);
};

/**
 * Clones the style of source scripts to write a new one.
 */
export const cloneScriptStyle = async (sourceScripts: string[], idea: string, language: string): Promise<string> => {
    const prompt = `You are an expert in linguistic analysis. Analyze the following script(s) from a YouTube channel: ${sourceScripts.join("\n---\n")}. Identify the core elements of the writing style (tone, pacing, vocabulary, sentence structure). Then, using the analyzed style, write a new, complete YouTube script about the topic: "${idea}". The output should be only the script text in ${language}.`;
    return generateText(prompt, "فشل استنساخ الأسلوب. الرجاء المحاولة مرة أخرى.");
};

/**
 * Converts a script into a list of scenes with image generation prompts.
 */
export const convertScriptToScenes = async (script: string, sceneCount: number, imageStyle: string, aspectRatio: string): Promise<Scene[]> => {
    const prompt = `You are an expert prompt engineer for AI image generators like Midjourney or DALL-E. Your task is to analyze the following YouTube script and divide it into approximately ${sceneCount} logical scenes. For each scene, you must generate a highly detailed, descriptive image prompt in ENGLISH that will create a visually stunning and relevant image.

**CRITICAL INSTRUCTIONS:**
1.  **Image Style:** All prompts must strictly adhere to this artistic style: "${imageStyle}". Integrate these style keywords naturally into every prompt.
2.  **Aspect Ratio:** The generated image should be suitable for a ${aspectRatio} aspect ratio. Add "--ar ${aspectRatio}" to the end of every prompt.
3.  **Output Format:** Provide a scene number, start/end timestamps, a detailed scene description (in the original script language), and the final English image prompt.

**Script:**
"${script}"`;

    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                scene_number: { type: Type.INTEGER },
                timestamp_start: { type: Type.STRING },
                timestamp_end: { type: Type.STRING },
                scene_description: { type: Type.STRING },
                image_prompt: { type: Type.STRING }
            },
            required: ['scene_number', 'timestamp_start', 'timestamp_end', 'scene_description', 'image_prompt']
        }
    };
    return generateJson(prompt, schema, []);
};


/**
 * Suggests visual effects for scenes.
 */
export const suggestVisualEffects = async (scenes: Scene[], tone?: string, style?: string): Promise<VisualEffect[]> => {
    const prompt = `Based on the following scenes for a YouTube video, and considering the overall tone is "${tone || 'neutral'}" and style is "${style || 'informative'}", suggest relevant visual effects and transitions. For each suggestion, specify the scene number, the timestamp, the type of effect/transition, and a brief description. Scenes: ${JSON.stringify(scenes)}`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                scene_number: { type: Type.INTEGER },
                timestamp: { type: Type.STRING },
                effect_type: { type: Type.STRING },
                description: { type: Type.STRING }
            },
            required: ['scene_number', 'timestamp', 'effect_type', 'description']
        }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Suggests sound effects for a script and scenes.
 */
export const suggestSoundEffects = async (script: string, scenes: Scene[]): Promise<SoundEffect[]> => {
    const prompt = `Analyze the script and scenes to suggest sound effects. For each effect, provide a name, placement timestamp, duration in seconds, and instruction. Script: "${script}". Scenes: ${JSON.stringify(scenes)}`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                effect_name: { type: Type.STRING },
                placement_timestamp: { type: Type.STRING },
                duration_seconds: { type: Type.NUMBER },
                instruction: { type: Type.STRING }
            },
            required: ['effect_name', 'placement_timestamp', 'duration_seconds', 'instruction']
        }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Recommends a voice tone for the voice-over.
 */
export const recommendVoiceTone = async (projectData: ProjectData): Promise<string> => {
    const prompt = `Based on the entire project data, recommend the ideal voice-over tone. Consider the niche: "${projectData.saved_niche?.name}", idea: "${projectData.selected_idea}", script tone: "${projectData.script_tone}", and script style: "${projectData.script_style}". The recommendation should be a short, descriptive sentence in Arabic.`;
    return generateText(prompt, "نبرة صوت احترافية وواضحة.");
};

/**
 * Generates SEO metadata for the video.
 */
export const generateSEO = async (projectData: ProjectData, language: string): Promise<SEOData> => {
    const prompt = `Generate SEO for a YouTube video. Niche: "${projectData.saved_niche?.name}", Idea: "${projectData.selected_idea}", Script: "${projectData.generated_script}". Provide an optimized title, a compelling description, a list of relevant keywords, and a description of the target audience. All output should be in ${language}.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            targetAudience: { type: Type.STRING }
        },
        required: ['title', 'description', 'keywords', 'targetAudience']
    };
    return generateJson(prompt, schema, { title: '', description: '', keywords: [], targetAudience: '' });
};

/**
 * Analyzes thumbnail styles from example images and returns a descriptive prompt.
 */
export const analyzeThumbnailStyle = async (images: File[]): Promise<string> => {
    const imageParts = await Promise.all(images.map(fileToGenerativePart));
    const prompt = "Analyze the provided thumbnail images. Describe in detail the common artistic style, including color palette, typography (font style, size, color, effects like outlines or shadows), composition (layout, subject placement), and overall mood. The output should be a detailed prompt that can be given to an image generation AI to create new thumbnails in the exact same style. Be very specific.";
    
    try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: { parts: [...imageParts, { text: prompt }] },
        });
        return response.text;
    } catch (error) {
        console.error("Thumbnail style analysis failed:", error);
        return "Failed to analyze style.";
    }
};

/**
 * Creates a thumbnail image.
 */
export const createThumbnail = async (stylePrompt: string, title: string, idea: string, customText?: string, template?: string): Promise<{ url: string; prompt: string }> => {
    let customTextPrompt = `The thumbnail must be eye-catching, high-resolution, and include the video title text clearly and prominently in Arabic.`;
    if (customText && customText.trim() !== '') {
        customTextPrompt += ` Also, prominently feature the following text in an attractive way: "${customText}".`;
    }
    const templateContext = template ? ` The video is a "${template}".` : '';
    const finalPrompt = `${stylePrompt}. The thumbnail should be for a video titled "${title}". The main idea of the video is "${idea}".${templateContext} ${customTextPrompt}`;
    
    try {
        const response = await ai.models.generateImages({
            model: imageGenerationModel,
            prompt: finalPrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        
        return { url: imageUrl, prompt: finalPrompt };
    } catch (error) {
        console.error("Thumbnail creation failed:", error);
        return { url: '', prompt: finalPrompt };
    }
};

/**
 * Analyzes a channel screenshot to understand its niche and style.
 */
export const analyzeChannelImage = async (image: File): Promise<string> => {
    const imagePart = await fileToGenerativePart(image);
    const prompt = "You are a world-class YouTube channel analyst. Analyze the provided screenshot of a YouTube channel. Identify the niche, the target audience, the overall visual style, the content format, and the general tone. Provide a concise but detailed analysis that can be used as a foundation to create a new, successful channel within the same niche. The output should be a single block of text.";
    
    try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: { parts: [imagePart, { text: prompt }] },
        });
        return response.text;
    } catch (error) {
        console.error("Channel image analysis failed:", error);
        return "Failed to analyze channel image.";
    }
};

/**
 * Suggests channel names based on an analysis.
 */
export const suggestChannelNames = async (analysis: string, language: string): Promise<string[]> => {
    const prompt = `Based on the following YouTube channel analysis, suggest 10 creative, unique, and catchy channel names in ${language}. The names should be relevant to the niche but distinct from any existing channels. Analysis: "${analysis}"`;
    const schema = {
        type: Type.ARRAY,
        items: { type: Type.STRING }
    };
    return generateJson(prompt, schema, []);
};

/**
 * Generates channel assets like description, keywords, and prompts for visuals.
 */
export const generateChannelAssets = async (analysis: string, channelName: string, language: string): Promise<{description: string, keywords: string[], logoPrompt: string, bannerPrompt:string}> => {
    const prompt = `Based on the channel analysis and the chosen name "${channelName}", generate the following assets in ${language}. The goal is to create a completely new and fresh brand identity, not to copy the analyzed channel. Also provide an English version of the description.
    1. A compelling channel description (in both ${language} and English, separated by '---').
    2. A list of 10-15 relevant SEO keywords.
    3. A detailed prompt for an AI image generator to create a professional, unique logo. The logo should be simple, memorable, and reflect the channel's niche with a fresh visual style.
    4. A detailed prompt for an AI image generator to create a YouTube channel banner that establishes a new visual identity, matching the new logo's style and the channel's theme.
    Analysis: "${analysis}"`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            description: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            logoPrompt: { type: Type.STRING },
            bannerPrompt: { type: Type.STRING }
        },
        required: ['description', 'keywords', 'logoPrompt', 'bannerPrompt']
    };
    return generateJson(prompt, schema, { description: '', keywords: [], logoPrompt: '', bannerPrompt: '' });
};


/**
 * Generates a logo image.
 */
export const generateLogo = async (prompt: string): Promise<{ url: string }> => {
    try {
        const response = await ai.models.generateImages({
            model: imageGenerationModel,
            prompt: `${prompt}, simple, modern, vector logo, high resolution`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '1:1',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        
        return { url: imageUrl };
    } catch (error) {
        console.error("Logo generation failed:", error);
        return { url: '' };
    }
};

/**
 * Generates a banner image.
 */
export const generateBanner = async (prompt: string): Promise<{ url: string }> => {
     try {
        const response = await ai.models.generateImages({
            model: imageGenerationModel,
            prompt: `${prompt}, youtube channel banner, high resolution, visually appealing, textless`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        
        return { url: imageUrl };
    } catch (error) {
        console.error("Banner generation failed:", error);
        return { url: '' };
    }
};

/**
 * Translates a search query to English for Pexels API compatibility.
 */
export const translateQueryToEnglish = async (query: string, language: string): Promise<string> => {
    if (language.toLowerCase() === 'english') {
        return query; // No translation needed
    }
    const prompt = `Translate the following search term to English. The translation should be optimized for searching on a stock photo/video website like Pexels.
    Source Language: "${language}"
    Search Term: "${query}"
    
    Return ONLY the translated English term, with no extra text, explanations, or quotes.`;
    
    const translatedQuery = await generateText(prompt, query); // Fallback to original query on error
    
    return translatedQuery.trim();
};
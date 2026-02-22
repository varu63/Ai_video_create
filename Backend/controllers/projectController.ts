import { Request, Response } from 'express';
import { prisma } from '../configs/prisma';
import * as Sentry from '@sentry/node';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Initialize the GenAI instance properly
// Use the exact environment variable name you've set up
const genAI = new GoogleGenerativeAI(process.env.Gemini_API_Key as string);

/**
 * Helper to convert local files to the format GenAI expects
 */
const loadImage = (filePath: string, mimeType: string) => {
    return {
        inlineData: {
            data: fs.readFileSync(filePath).toString('base64'),
            mimeType
        }
    };
};

export const createProject = async (req: Request, res: Response) => {
    let temprojectId: string | undefined;
    const { userId } = req.auth();
    let isCreditsDeducted = false;


    const {
        name = "New Project",
        aspectRatio = "1:1",
        userPrompt,
        productName,
        productDescription,
        targetLength = 5
    } = req.body;

    const images = req.files as Express.Multer.File[];

    // Basic Validation
    if (!images || !Array.isArray(images) || images.length < 2 || !productName) {
        return res.status(400).json({
            message: "At least 2 images (person and product) are required and product name is mandatory"
        });
    }

    try {
        // Credit Check
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.credits < 5) {
            return res.status(400).json({ message: "Insufficient credits" });
        }

        // Deduct Credits
        await prisma.user.update({
            where: { id: userId },
            data: { credits: { decrement: 5 } }
        });
        isCreditsDeducted = true;

        // 1. Upload input images to Cloudinary for record-keeping
        const uploadedImages = await Promise.all(images.map(async (file) => {
            const result = await cloudinary.uploader.upload(file.path, { resource_type: "image" });
            return result.secure_url;
        }));

        // 2. Create initial project record
        const project = await prisma.project.create({
            data: {
                name, userId, productName, productDescription,
                userPrompt, aspectRatio, uploadedImages,
                targetLength: parseInt(targetLength.toString()),
                isGenerating: true
            }
        });
        temprojectId = project.id;

        // 3. Setup AI Model (Fixed: Calling on instance genAI)
        const modelName = "imagen-3.0-fast-001"; 
        const model = genAI.getGenerativeModel({ model: modelName });

        const imageParts = [
            loadImage(images[0].path, images[0].mimetype),
            loadImage(images[1].path, images[1].mimetype)
        ];

        const promptText = `
            Combine the person from the first image with the product (${productName}) from the second image.
            Description: ${productDescription}.
            The person should be naturally interacting with the product.
            Setting: Professional studio, high-end commercial lighting.
            Aspect Ratio: ${aspectRatio}.
            Style: Photorealistic, 8k resolution. ${userPrompt || ""}
        `;

        // 4. Generate the Image
        const result = await model.generateContent({
            contents: [{
                role: 'user',
                parts: [...imageParts, { text: promptText }]
            }]
        });

        const response = await result.response;
        // Fixed: Type assertion to avoid "implicitly any" error
        const imagePart = response.candidates?.[0]?.content.parts.find((part: any) => part.inlineData);

        if (!imagePart || !imagePart.inlineData) {
            throw new Error("AI did not return an image. Ensure you have Imagen 3 access.");
        }

        const base64Image = `data:image/png;base64,${imagePart.inlineData.data}`;

        // 5. Upload result to Cloudinary
        const uploadResponse = await cloudinary.uploader.upload(base64Image, {
            resource_type: "image",
        });

        // 6. Update project with result
        await prisma.project.update({
            where: { id: project.id },
            data: {
                generatedImage: uploadResponse.secure_url,
                isGenerating: false
            }
        });

        // Cleanup local files after successful processing
        images.forEach(f => fs.unlinkSync(f.path));

        return res.json({ projectId: project.id });

    } catch (error: any) {
        console.error("Project Creation Error:", error);

        if (temprojectId) {
            await prisma.project.update({
                where: { id: temprojectId },
                data: { isGenerating: false, error: error.message }
            });
        }

        if (isCreditsDeducted) {
            await prisma.user.update({
                where: { id: userId },
                data: { credits: { increment: 5 } }
            });
        }

        Sentry.captureException(error);
        return res.status(500).json({ message: error.message });
    }
};

export const createvideo = async (req: Request, res: Response) => {
    const { userId } = req.auth();
    const { projectId } = req.body;
    let isCreditsDeducted = false;

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.credits < 10) return res.status(401).json({ message: "Insufficient credits" });

        const project = await prisma.project.findUnique({
            where: { id: projectId, userId }
        });

        if (!project || !project.generatedImage) {
            return res.status(404).json({ message: "Valid generated image required for video" });
        }

        await prisma.user.update({
            where: { id: userId },
            data: { credits: { decrement: 10 } }
        });
        isCreditsDeducted = true;

        await prisma.project.update({
            where: { id: projectId },
            data: { isGenerating: true }
        });

        // Download image to buffer for Veo
        const imageResp = await axios.get(project.generatedImage, { responseType: 'arraybuffer' });
        const imageBase64 = Buffer.from(imageResp.data).toString('base64');

        // Setup Veo Model
        const model = genAI.getGenerativeModel({ model: "veo-1-generate-preview" });
        
        const prompt = `Make the person showcase the product: ${project.productName}. 
                        ${project.productDescription || ""}`;

        // Fixed: Correct method call for video generation
        const videoResult = await (model as any).generateContent({
            contents: [{
                role: 'user',
                parts: [
                    { inlineData: { data: imageBase64, mimeType: "image/png" } },
                    { text: prompt }
                ]
            }]
        });
        
        // Note: Real Veo implementations often use polling. 
        // This is simplified to match the SDK structure.
        const videoResponse = await videoResult.response;
        const videoPart = videoResponse.candidates?.[0]?.content.parts.find((p: any) => p.inlineData);

        if (!videoPart) throw new Error("Video generation failed");

        const videoBase64 = `data:video/mp4;base64,${videoPart.inlineData.data}`;
        const uploadResult = await cloudinary.uploader.upload(videoBase64, {
            resource_type: "video",
        });

        await prisma.project.update({
            where: { id: projectId },
            data: { generatedVideo: uploadResult.secure_url, isGenerating: false }
        });

        res.json({ message: "Video generated successfully", videoUrl: uploadResult.secure_url });

    } catch (error: any) {
        if (projectId) {
            await prisma.project.update({
                where: { id: projectId },
                data: { isGenerating: false, error: error.message }
            });
        }
        if (isCreditsDeducted) {
            await prisma.user.update({ where: { id: userId }, data: { credits: { increment: 10 } } });
        }
        Sentry.captureException(error);
        res.status(500).json({ message: error.message });
    }
};

export const getAllPublishedProjects = async (req: Request, res: Response) => {
    try {
        const projects = await prisma.project.findMany({
            where: { isPublished: true }
        });
        res.json({ projects });
    } catch (error: any) {
        Sentry.captureException(error);
        res.status(500).json({ message: error.message });
    }
};

export const deletproject = async (req: Request, res: Response) => {
    try {
        const { userId } = req.auth();
        const { projectId } = req.params;

        // Fixed: Ensuring ID is treated as a string to avoid Prisma errors
        const project = await prisma.project.findUnique({
            where: { id: String(projectId), userId }
        });

        if (!project) return res.status(404).json({ message: "Project not found" });

        await prisma.project.delete({
            where: { id: String(projectId) }
        });

        res.json({ message: "Project deleted successfully" });
    } catch (error: any) {
        Sentry.captureException(error);
        res.status(500).json({ message: error.message });
    }
};
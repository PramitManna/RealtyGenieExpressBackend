import type { Request, Response } from 'express';
import { clerkClient } from '@clerk/express';
import { RealtorModel } from '../models/realtor.model';
import { UserModel } from '../models/user.model';

export const getCurrentUser = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Get user info from Clerk
        const clerkUser = await clerkClient.users.getUser(clerkUserId);
        
        const realtor = await RealtorModel.findOne({ clerkUserId });
        
        if (realtor) {
            return res.json({
                id: realtor._id,
                clerkUserId: realtor.clerkUserId,
                username: clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress || 'User',
                email: clerkUser.emailAddresses[0]?.emailAddress,
                profileImageUrl: clerkUser.imageUrl,
                isOnboarded: true,
                
                phNo: realtor.phNo,
                brokerageName: realtor.brokerageName,
                professionalEmail: realtor.professionalEmail,
                yearsInBusiness: realtor.yearsInBusiness,
                markets: realtor.markets,
                realtorType: realtor.realtorType,
                calendlyLink: realtor.calendlyLink,
                signatureImageUrl: realtor.signatureImageUrl,
                brandLogoUrl: realtor.brandLogoUrl,
                brokerageLogoUrl: realtor.brokerageLogoUrl,
                createdAt: realtor.createdAt
            });
        }

        let user = await UserModel.findOne({ clerkUserId });
        
        if (!user) {
            user = new UserModel({
                clerkUserId,
                username: clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress || 'User',
                email: clerkUser.emailAddresses[0]?.emailAddress,
                profileImageUrl: clerkUser.imageUrl
            });
            await user.save();
        }

        res.json({
            id: user._id,
            clerkUserId: user.clerkUserId,
            username: user.username,
            email: user.email,
            profileImageUrl: user.profileImageUrl,
            isOnboarded: false,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user information' });
    }
};

export const createOrUpdateRealtor = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        const {
            phNo,
            brokerageName,
            professionalEmail,
            yearsInBusiness,
            markets,
            realtorType,
            calendlyLink,
            signatureImageUrl,
            brandLogoUrl,
            brokerageLogoUrl
        } = req.body;

        let realtor = await RealtorModel.findOne({ clerkUserId });

        if (realtor) {
            Object.assign(realtor, {
                phNo,
                brokerageName,
                professionalEmail,
                yearsInBusiness,
                markets,
                realtorType,
                calendlyLink,
                signatureImageUrl,
                brandLogoUrl,
                brokerageLogoUrl
            });
            await realtor.save();
        } else {
            realtor = new RealtorModel({
                clerkUserId,
                phNo,
                brokerageName,
                professionalEmail,
                yearsInBusiness,
                markets,
                realtorType,
                calendlyLink,
                signatureImageUrl,
                brandLogoUrl,
                brokerageLogoUrl,
                campaignsId: []
            });
            await realtor.save();
        }

        res.json(realtor);
    } catch (error) {
        console.error('Error creating/updating realtor:', error);
        res.status(500).json({ error: 'Failed to create or update realtor profile' });
    }
};
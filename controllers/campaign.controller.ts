import { CampaignModel } from '../models/campaing.model';
import { RealtorModel } from '../models/realtor.model';
import { LeadModel } from '../models/lead.model';
import type { Request, Response } from 'express';

export const getAllCampaigns = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        const realtor = await RealtorModel.findOne({ clerkUserId }).populate('campaignsId');
        
        if (!realtor) {
            return res.status(404).json({ error: 'Realtor profile not found' });
        }

        // Get campaigns for this realtor and calculate total leads for each
        const campaignData = (realtor.campaignsId as any[]).map((campaign) => {
            // Count leads from the campaign's leads array
            const totalLeads = campaign.leads ? campaign.leads.length : 0;
            
            return {
                id: campaign._id,
                name: campaign.campaignName,
                totalLeads: totalLeads,
                createdAt: campaign.createdAt,
                status: campaign.status.toLowerCase(),
                objective: campaign.objective,
                targetPersona: campaign.targetPersona,
                description: campaign.description
            };
        });
        
        res.json(campaignData);
    } catch (error) {
        console.error('Error fetching campaigns:', error);
        res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
};

// Create a new campaign
export const createCampaign = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Find the realtor
        const realtor = await RealtorModel.findOne({ clerkUserId });
        
        if (!realtor) {
            return res.status(404).json({ error: 'Realtor profile not found' });
        }

        const { name, objective, targetPersona, description } = req.body;

        // Create new campaign
        const campaign = new CampaignModel({
            campaignName: name,
            objective,
            targetPersona,
            description,
            status: 'Active',
            realtorId: realtor._id
        });

        await campaign.save();

        // Add campaign to realtor's campaigns array
        realtor.campaignsId.push(campaign._id as any);
        await realtor.save();

        res.json({ success: true });
    } catch (error) {
        console.error('Error creating campaign:', error);
        res.status(500).json({ error: 'Failed to create campaign' });
    }
};

// Update campaign status
export const updateCampaignStatus = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Find the realtor
        const realtor = await RealtorModel.findOne({ clerkUserId });
        
        if (!realtor) {
            return res.status(404).json({ error: 'Realtor profile not found' });
        }

        const { campaignId, status } = req.body;

        // Find and update campaign status that belongs to this realtor
        const campaign = await CampaignModel.findOneAndUpdate(
            { _id: campaignId, realtorId: realtor._id },
            { status },
            { new: true }
        );

        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error updating campaign status:', error);
        res.status(500).json({ error: 'Failed to update campaign status' });
    }
};

// Update a campaign
export const updateCampaign = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Find the realtor
        const realtor = await RealtorModel.findOne({ clerkUserId });
        
        if (!realtor) {
            return res.status(404).json({ error: 'Realtor profile not found' });
        }

        const { name, objective, targetPersona, description, campaignId } = req.body;

        // Find and update campaign that belongs to this realtor
        const campaign = await CampaignModel.findOneAndUpdate(
            { _id: campaignId, realtorId: realtor._id },
            { 
                campaignName: name,
                objective,
                targetPersona,
                description
            },
            { new: true }
        );

        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error updating campaign:', error);
        res.status(500).json({ error: 'Failed to update campaign' });
    }
};

// Delete a campaign
export const deleteCampaign = async (req: Request, res: Response) => {
    try {
        const clerkUserId = req.userId;
        
        if (!clerkUserId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Find the realtor
        const realtor = await RealtorModel.findOne({ clerkUserId });
        
        if (!realtor) {
            return res.status(404).json({ error: 'Realtor profile not found' });
        }

        const { campaignId } = req.body;

        // Find and delete campaign that belongs to this realtor
        const campaign = await CampaignModel.findOneAndDelete({ 
            _id: campaignId, 
            realtorId: realtor._id 
        });

        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        // Remove campaign from realtor's campaigns array
        realtor.campaignsId = realtor.campaignsId.filter(
            (cId: any) => cId.toString() !== campaignId
        );
        await realtor.save();

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting campaign:', error);
        res.status(500).json({ error: 'Failed to delete campaign' });
    }
};
import mongoose from "mongoose";

const RealtorSchema = new mongoose.Schema(
    {
        clerkUserId: { type: String, required: true, unique: true },
        phNo: { type: String, required: true, unique: true },
       brokerageName: { type: String, required: true },
       professionalEmail: { type: String, required: true, unique: true },
       yearsInBusiness: { type: Number, required: true },
       markets: [{ type: String}],
       realtorType: { type: String, enum: ['Individual', 'Agency'], required: true },
       calendlyLink: { type: String, required: false },
       signatureImageUrl: { type: String, required: false },
       brandLogoUrl: { type: String, required: false },
       brokerageLogoUrl: { type: String, required: false },
       campaignsId: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CampaignModel' }],
    },
    { timestamps: true }
);

export const RealtorModel = mongoose.model("RealtorModel", RealtorSchema);
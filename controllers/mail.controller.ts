import type { Request, Response } from 'express';
import { emailQueue } from "../queues/emailQueue.js";
import { MailModel } from '../models/mails.model.js';
import { generateMail } from '../services/generateMail.js';
import { v4 as uuid } from "uuid";


export const scheduleMail = async (req: Request, res: Response) => {
    const realtor = req.realtor; 

    if (!realtor) {
        return res.status(403).json({ error: 'Realtor access required' });
    }

    const { to, mailId, stepId, delaySeconds } = req.body;
     if (!mailId || !stepId || delaySeconds === undefined) {
        return res.status(400).json({ error: "mailId, stepId and delaySeconds are required" });
    }
    console.log("API: scheduling job for", to, "with delay", delaySeconds, "seconds", "and mailId", mailId);

    await emailQueue.add(
        "send-email",
        { mailId, stepId },
        {
            delay: delaySeconds * 1000, 
            removeOnComplete: true
        }
    );

    res.json({ success: true });
}

export const generateEmails = async (req: Request, res: Response) => {
  try {
    const realtor = req.realtor;
    if (!realtor) {
      return res.status(403).json({ error: "Realtor access required" });
    }

    const { to } = req.body;
    if (!to) {
      return res.status(400).json({ error: "Recipient email (to) is required" });
    }

    const mails = [
      generateMail("Sample Topic 1"),
      generateMail("Sample Topic 2"),
      generateMail("Sample Topic 3"),
      generateMail("Sample Topic 4")
    ];

    // Create ONE Mail document with steps
    const mailDoc = await MailModel.create({
      to,
      status: "active",
      steps: mails.map((m, index) => ({
        stepId: uuid(),
        step: index,           
        sent: false,
        subject: m.mail.subject,
        body: m.mail.body
      }))
    });

    res.json({
      success: true,
      mailId: mailDoc._id,
      steps: mailDoc.steps.map(s => ({
        stepId: s.stepId,
        step: s.step
      }))
    });
  } catch (error) {
    console.error("Error generating emails:", error);
    res.status(500).json({ error: "Failed to generate emails" });
  }
};
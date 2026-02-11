console.log("ROUTES FILE LOADED");

import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { faker } from "@faker-js/faker";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all candidates
  app.get(api.candidates.list.path, async (req, res) => {
    const candidates = await storage.getCandidates();
    res.json(candidates);
  });

  // Get single candidate
  app.get(api.candidates.get.path, async (req, res) => {
    const candidate = await storage.getCandidate(Number(req.params.id));
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }
    res.json(candidate);
  });

  // Seed Data Endpoint
  console.log("REGISTERING ROUTE:", api.seed.generate.path);

  app.post(api.seed.generate.path, async (req, res) => {
    console.log("SEED ROUTE HIT");
    try {
      // Clear existing data to keep it clean (optional, but good for "assignment" mode)
      await storage.clearAllData();

      const SKILLS = [
        "Lean Manufacturing", "Six Sigma", "Waste Management", "Safety Compliance",
        "Team Leadership", "Process Optimization", "Inventory Control", "Sustainability Reporting",
        "Crisis Management", "Conflict Resolution", "Data Analysis", "Supply Chain"
      ];

      const candidatesData = [];

      // Generate 40 candidates
      for (let i = 0; i < 40; i++) {
        const sex = faker.person.sexType();
        const firstName = faker.person.firstName(sex);
        const lastName = faker.person.lastName();
        const name = `${firstName} ${lastName}`;
        const email = faker.internet.email({ firstName, lastName, provider: "example.com" }) + `.${i}`;

        const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`;
        
        // Create Candidate
        const candidate = await storage.createCandidate({
          name,
          email,
          avatarUrl,
          experienceYears: faker.number.int({ min: 2, max: 20 }),
          skills: faker.helpers.arrayElements(SKILLS, { min: 3, max: 6 }),
          bio: faker.person.bio(),
          location: faker.location.city() + ", " + faker.location.country(),
        });

        // Simulate AI Scoring (0-100)
        const crisisScore = faker.number.int({ min: 40, max: 98 });
        const sustainabilityScore = faker.number.int({ min: 50, max: 99 });
        const motivationScore = faker.number.int({ min: 60, max: 100 });
        
        // Mock AI Feedback
        const feedback = `
          **Crisis Management**: ${crisisScore > 80 ? "Excellent" : "Average"} handling of pressure. 
          **Sustainability**: ${sustainabilityScore > 80 ? "Deep" : "Moderate"} understanding of green practices.
          **Motivation**: ${motivationScore > 90 ? "Highly" : "Moderately"} inspiring leadership style.
        `.trim();

        await storage.createEvaluation({
          candidateId: candidate.id,
          crisisScore,
          sustainabilityScore,
          motivationScore,
          aiFeedback: feedback,
        });

        // Calculate Rank/Score
        const totalScore = Math.round((crisisScore + sustainabilityScore + motivationScore) / 3);
        
        candidatesData.push({
          candidateId: candidate.id,
          totalScore,
        });
      }

      // Sort by score to determine rank
      candidatesData.sort((a, b) => b.totalScore - a.totalScore);

      console.log(
  "ABOUT TO INSERT RANKINGS. candidatesData length =",
  candidatesData.length
);

      // Insert Rankings
      for (let i = 0; i < candidatesData.length; i++) {
        await storage.createRanking({
          candidateId: candidatesData[i].candidateId,
          totalScore: candidatesData[i].totalScore,
          ranking: i + 1,
        });
      }

      res.json({ message: "Successfully generated 40 candidates", count: 40 });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ message: "Failed to seed data" });
    }
  });

  return httpServer;
}

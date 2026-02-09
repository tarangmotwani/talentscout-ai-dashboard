
import { db } from "./db";
import {
  candidates,
  evaluations,
  rankings,
  type Candidate,
  type InsertCandidate,
  type Evaluation,
  type InsertEvaluation,
  type Ranking,
  type InsertRanking,
  type CandidateWithDetails
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Candidates
  getCandidates(): Promise<CandidateWithDetails[]>;
  getCandidate(id: number): Promise<CandidateWithDetails | undefined>;
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  
  // Evaluations
  createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
  
  // Rankings
  createRanking(ranking: InsertRanking): Promise<Ranking>;
  clearAllData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCandidates(): Promise<CandidateWithDetails[]> {
    return await db.query.candidates.findMany({
      with: {
        evaluation: true,
        ranking: true,
      },
      orderBy: desc(candidates.id), // Sort by ID usually, but rankings sort is handled in service/frontend
    });
  }

  async getCandidate(id: number): Promise<CandidateWithDetails | undefined> {
    return await db.query.candidates.findFirst({
      where: eq(candidates.id, id),
      with: {
        evaluation: true,
        ranking: true,
      },
    });
  }

  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const [newCandidate] = await db.insert(candidates).values(candidate).returning();
    return newCandidate;
  }

  async createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation> {
    const [newEval] = await db.insert(evaluations).values(evaluation).returning();
    return newEval;
  }

  async createRanking(ranking: InsertRanking): Promise<Ranking> {
    const [newRanking] = await db.insert(rankings).values(ranking).returning();
    return newRanking;
  }

  async clearAllData(): Promise<void> {
    await db.delete(rankings);
    await db.delete(evaluations);
    await db.delete(candidates);
  }
}

export const storage = new DatabaseStorage();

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
  type CandidateWithDetails,
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  getCandidates(): Promise<CandidateWithDetails[]>;
  getCandidate(id: number): Promise<CandidateWithDetails | undefined>;
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
  createRanking(ranking: InsertRanking): Promise<Ranking>;
  clearAllData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ======================
  // GET ALL CANDIDATES
  // ======================
  async getCandidates(): Promise<CandidateWithDetails[]> {
    const rows = await db
      .select({
        candidate: candidates,
        evaluation: evaluations,
        ranking: rankings,
      })
      .from(candidates)
      .leftJoin(evaluations, eq(evaluations.candidateId, candidates.id))
      .leftJoin(rankings, eq(rankings.candidateId, candidates.id))
      .orderBy(desc(candidates.id));

    return rows.map((row) => ({
      ...row.candidate,
      evaluation: row.evaluation ?? undefined,
      ranking: row.ranking ?? undefined,
    }));
  }

  // ======================
  // GET SINGLE CANDIDATE
  // ======================
  async getCandidate(id: number): Promise<CandidateWithDetails | undefined> {
    const rows = await db
      .select({
        candidate: candidates,
        evaluation: evaluations,
        ranking: rankings,
      })
      .from(candidates)
      .leftJoin(evaluations, eq(evaluations.candidateId, candidates.id))
      .leftJoin(rankings, eq(rankings.candidateId, candidates.id))
      .where(eq(candidates.id, id));

    if (rows.length === 0) return undefined;

    const row = rows[0];
    return {
      ...row.candidate,
      evaluation: row.evaluation ?? undefined,
      ranking: row.ranking ?? undefined,
    };
  }

  // ======================
  // CREATE CANDIDATE
  // ======================
  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
  await db.insert(candidates).values({
    ...candidate,
    skills: Array.isArray(candidate.skills)
      ? [...candidate.skills]
      : [],
  });

  const [row] = await db
    .select()
    .from(candidates)
    .where(eq(candidates.email, candidate.email));

  if (!row) {
    throw new Error("Failed to fetch inserted candidate");
  }

  return row;
}


  // ======================
  // CREATE EVALUATION
  // ======================
  async createEvaluation(
  evaluation: InsertEvaluation
): Promise<Evaluation> {
  await db.insert(evaluations).values(evaluation);

  const [row] = await db
    .select()
    .from(evaluations)
    .where(eq(evaluations.candidateId, evaluation.candidateId));

  if (!row) {
    throw new Error("Failed to fetch inserted evaluation");
  }

  return row;
}


  // ======================
  // CREATE RANKING
  // ======================
 async createRanking(ranking: InsertRanking): Promise<Ranking> {
  console.log("INSERTING RANKING:", ranking);

  await db.insert(rankings).values(ranking);

  const [row] = await db
    .select()
    .from(rankings)
    .where(eq(rankings.candidateId, ranking.candidateId));

  if (!row) {
    throw new Error("Failed to fetch inserted ranking");
  }

  return row;
}

  // ======================
  // CLEAR ALL DATA
  // ======================
  async clearAllData(): Promise<void> {
    await db.delete(rankings);
    await db.delete(evaluations);
    await db.delete(candidates);
  }
}

export const storage = new DatabaseStorage();


import { pgTable, text, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const candidates = pgTable("candidates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  avatarUrl: text("avatar_url"),
  experienceYears: integer("experience_years").notNull(),
  skills: jsonb("skills").$type<string[]>().notNull(), // Array of strings
  bio: text("bio").notNull(),
  location: text("location").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluations = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidates.id).notNull(),
  crisisScore: integer("crisis_score").notNull(), // 0-100
  sustainabilityScore: integer("sustainability_score").notNull(), // 0-100
  motivationScore: integer("motivation_score").notNull(), // 0-100
  aiFeedback: text("ai_feedback").notNull(), // Mock AI summary
  createdAt: timestamp("created_at").defaultNow(),
});

// While rankings can be computed, the assignment asks for a table
export const rankings = pgTable("rankings", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidates.id).notNull().unique(),
  totalScore: integer("total_score").notNull(), // Average or weighted sum
  rank: integer("rank").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// === RELATIONS ===

export const candidatesRelations = relations(candidates, ({ one }) => ({
  evaluation: one(evaluations, {
    fields: [candidates.id],
    references: [evaluations.candidateId],
  }),
  ranking: one(rankings, {
    fields: [candidates.id],
    references: [rankings.candidateId],
  }),
}));

export const evaluationsRelations = relations(evaluations, ({ one }) => ({
  candidate: one(candidates, {
    fields: [evaluations.candidateId],
    references: [candidates.id],
  }),
}));

export const rankingsRelations = relations(rankings, ({ one }) => ({
  candidate: one(candidates, {
    fields: [rankings.candidateId],
    references: [candidates.id],
  }),
}));

// === SCHEMAS ===

export const insertCandidateSchema = createInsertSchema(candidates).omit({ id: true, createdAt: true });
export const insertEvaluationSchema = createInsertSchema(evaluations).omit({ id: true, createdAt: true });
export const insertRankingSchema = createInsertSchema(rankings).omit({ id: true, updatedAt: true });

// === TYPES ===

export type Candidate = typeof candidates.$inferSelect;
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;

export type Evaluation = typeof evaluations.$inferSelect;
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;

export type Ranking = typeof rankings.$inferSelect;
export type InsertRanking = z.infer<typeof insertRankingSchema>;

export type CandidateWithDetails = Candidate & {
  evaluation?: Evaluation;
  ranking?: Ranking;
};

import {
  mysqlTable,
  int,
  varchar,
  text,
  json,
  timestamp,
} from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const candidates = mysqlTable("candidates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  avatarUrl: text("avatar_url"),
  experienceYears: int("experience_years").notNull(),
  skills: json("skills").$type<string[]>().notNull(), // JSON array
  bio: text("bio").notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluations = mysqlTable("evaluations", {
  id: int("id").autoincrement().primaryKey(),
  candidateId: int("candidate_id")
    .notNull()
    .references(() => candidates.id),
  crisisScore: int("crisis_score").notNull(), // 0–100
  sustainabilityScore: int("sustainability_score").notNull(), // 0–100
  motivationScore: int("motivation_score").notNull(), // 0–100
  aiFeedback: text("ai_feedback").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rankings = mysqlTable("rankings", {
  id: int("id").autoincrement().primaryKey(),
  candidateId: int("candidate_id")
    .notNull()
    .unique()
    .references(() => candidates.id),
  totalScore: int("total_score").notNull(),
  ranking: int("ranking").notNull(), // ✅ renamed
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

export const insertCandidateSchema = createInsertSchema(candidates).omit({
  id: true,
  createdAt: true,
});

export const insertEvaluationSchema = createInsertSchema(evaluations).omit({
  id: true,
  createdAt: true,
});

export const insertRankingSchema = createInsertSchema(rankings).omit({
  id: true,
  updatedAt: true,
});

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

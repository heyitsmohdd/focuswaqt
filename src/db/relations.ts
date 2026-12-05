import { relations } from "drizzle-orm/relations";
import { user, session, profiles, account } from "./schema";

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	sessions: many(session),
	profiles: many(profiles),
	accounts: many(account),
}));

export const profilesRelations = relations(profiles, ({one}) => ({
	user: one(user, {
		fields: [profiles.id],
		references: [user.id]
	}),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));
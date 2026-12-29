import {blob,sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core'
export const versions=sqliteTable('versions',{company:text('company').notNull(),revision:integer('revision').notNull(),body:text('body').notNull(),stamp:text('stamp').notNull()},t=>[primaryKey({columns:[t.company,t.revision]})])
export const workspaceSettings=sqliteTable('workspace_settings',{key:text('key').primaryKey()})
export const extensionAccounts=sqliteTable('extension_accounts',{
 owner:text('owner').primaryKey().notNull(),
 revision:integer('revision').notNull(),
 payload:blob('payload',{mode:'buffer'}).notNull()
})

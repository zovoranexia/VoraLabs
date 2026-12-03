-- Rebrand: VoraDev -> Vora Labs (column defaults on SiteSettings).
ALTER TABLE "SiteSettings" ALTER COLUMN "siteName" SET DEFAULT 'Vora Labs';
ALTER TABLE "SiteSettings" ALTER COLUMN "titleTemplate" SET DEFAULT '%s | Vora Labs';

-- Update an existing settings row only if it still carries the old defaults (never overwrite custom values).
UPDATE "SiteSettings" SET "siteName" = 'Vora Labs' WHERE "siteName" = 'VoraDev';
UPDATE "SiteSettings" SET "titleTemplate" = '%s | Vora Labs' WHERE "titleTemplate" = '%s | VoraDev';

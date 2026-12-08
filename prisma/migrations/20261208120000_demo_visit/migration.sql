-- CreateTable
CREATE TABLE "DemoVisit" (
    "id" TEXT NOT NULL,
    "projectSlug" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "detail" TEXT,
    "ip" TEXT,
    "visitorHash" TEXT NOT NULL,
    "country" TEXT,
    "device" TEXT NOT NULL,
    "browser" TEXT,
    "os" TEXT,
    "userAgent" TEXT,
    "referrer" TEXT,
    "locale" TEXT,
    "isBot" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemoVisit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DemoVisit_createdAt_idx" ON "DemoVisit"("createdAt");

-- CreateIndex
CREATE INDEX "DemoVisit_projectSlug_createdAt_idx" ON "DemoVisit"("projectSlug", "createdAt");

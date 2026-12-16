CREATE TABLE "AiRateLimit" (
    "userId" INTEGER PRIMARY KEY,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "count" INTEGER NOT NULL,
    CONSTRAINT "AiRateLimit_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

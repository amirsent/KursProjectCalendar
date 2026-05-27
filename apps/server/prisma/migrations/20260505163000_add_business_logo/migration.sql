ALTER TABLE "Business" ADD COLUMN "logoUrl" TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=400&q=80';

ALTER TABLE "Business" ALTER COLUMN "logoUrl" DROP DEFAULT;

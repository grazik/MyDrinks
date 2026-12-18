-- AlterTable
ALTER TABLE "Drink" ADD COLUMN     "isVirginAllowed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "virginNote" TEXT;

-- AlterTable
ALTER TABLE "Ingredient" ADD COLUMN     "isAlcoholic" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "isVirgin" BOOLEAN NOT NULL DEFAULT false;


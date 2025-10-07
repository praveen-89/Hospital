-- AlterTable
ALTER TABLE `DoctorProfile` ADD COLUMN `consultationFee` INTEGER NULL DEFAULT 500,
    ADD COLUMN `consultationModes` VARCHAR(191) NULL,
    ADD COLUMN `diabetesCareNotes` TEXT NULL,
    ADD COLUMN `experienceYears` INTEGER NULL DEFAULT 5,
    ADD COLUMN `rating` DOUBLE NULL DEFAULT 4.6;

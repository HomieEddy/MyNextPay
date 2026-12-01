ALTER TABLE `recurring_item` ADD `every_months` integer;--> statement-breakpoint
UPDATE `recurring_item` SET `every_months` = 1 WHERE `schedule_kind` = 'monthly';

import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedAdminUser1714825200003 implements MigrationInterface {
  name = 'SeedAdminUser1714825200003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Admin password: Admin@12345 (change via DB after first login)
    await queryRunner.query(`
      INSERT INTO "users" ("email", "password_hash", "role")
      VALUES (
        'admin@urlshortener.local',
        '$2b$10$rOvHPW2rDYmCqKH6Z0OUmeMDL.ZKzBgkPSfVqQNWZV2YxoKHQNkCa',
        'admin'
      )
      ON CONFLICT ("email") DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "users" WHERE "email" = 'admin@urlshortener.local'
    `);
  }
}

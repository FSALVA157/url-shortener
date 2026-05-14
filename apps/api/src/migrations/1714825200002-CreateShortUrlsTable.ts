import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShortUrlsTable1714825200002 implements MigrationInterface {
  name = 'CreateShortUrlsTable1714825200002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "short_urls" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "short_code" character varying(16) NOT NULL,
        "destination_url" character varying(2048) NOT NULL,
        "user_id" uuid NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "expires_at" TIMESTAMPTZ,
        "click_count" integer NOT NULL DEFAULT 0,
        CONSTRAINT "UQ_short_urls_short_code" UNIQUE ("short_code"),
        CONSTRAINT "PK_short_urls_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_short_urls_user_id" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_short_urls_short_code" ON "short_urls" ("short_code")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_short_urls_user_id" ON "short_urls" ("user_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_short_urls_user_id_created_at" ON "short_urls" ("user_id", "created_at" DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_short_urls_user_id_created_at"`);
    await queryRunner.query(`DROP INDEX "IDX_short_urls_user_id"`);
    await queryRunner.query(`DROP INDEX "IDX_short_urls_short_code"`);
    await queryRunner.query(`DROP TABLE "short_urls"`);
  }
}

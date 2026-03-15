-- AddForeignKey
ALTER TABLE "SlugCache" ADD CONSTRAINT "SlugCache_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

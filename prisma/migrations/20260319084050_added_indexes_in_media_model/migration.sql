-- CreateIndex
CREATE INDEX "media_object_type_idx" ON "media"("object_type");

-- CreateIndex
CREATE INDEX "media_object_id_idx" ON "media"("object_id");

-- CreateIndex
CREATE INDEX "media_type_idx" ON "media"("type");

-- CreateIndex
CREATE INDEX "media_created_at_idx" ON "media"("created_at");

package com.mystore.storage;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

// Development only: files go to a folder on disk and are served under /api/uploads/
public class LocalImageStorage implements ImageStorage {

    private final Path folder;

    public LocalImageStorage(Path folder) {
        this.folder = folder;
    }

    @Override
    public StoredImage save(byte[] content, ImageType type) {
        // Our own random name: a client file name like "../../app.jar" could escape the folder
        String name = UUID.randomUUID() + "." + type.extension();
        try {
            Files.createDirectories(folder);
            Files.write(folder.resolve(name), content);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return new StoredImage("/api/uploads/" + name, name);
    }

    @Override
    public void delete(String storageId) {
        try {
            Files.deleteIfExists(folder.resolve(storageId));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}

package com.mystore.storage;

public interface ImageStorage {

    StoredImage save(byte[] content, ImageType type);

    void delete(String storageId);
}

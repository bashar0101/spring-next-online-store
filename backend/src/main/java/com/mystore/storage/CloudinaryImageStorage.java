package com.mystore.storage;

import com.cloudinary.Cloudinary;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Map;

public class CloudinaryImageStorage implements ImageStorage {

    private final Cloudinary cloudinary;

    public CloudinaryImageStorage(String cloudinaryUrl) {
        this.cloudinary = new Cloudinary(cloudinaryUrl);
        this.cloudinary.config.secure = true;
    }

    @Override
    public StoredImage save(byte[] content, ImageType type) {
        try {
            Map<?, ?> result = cloudinary.uploader().upload(content,
                    Map.of("folder", "mystore", "resource_type", "image"));
            return new StoredImage((String) result.get("secure_url"), (String) result.get("public_id"));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @Override
    public void delete(String storageId) {
        try {
            cloudinary.uploader().destroy(storageId, Map.of("invalidate", true));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}

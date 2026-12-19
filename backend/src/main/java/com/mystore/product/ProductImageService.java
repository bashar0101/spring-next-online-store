package com.mystore.product;

import com.mystore.common.ApiException;
import com.mystore.product.dto.AdminProductResponse;
import com.mystore.storage.ImageStorage;
import com.mystore.storage.ImageType;
import com.mystore.storage.StoredImage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

// Not @Transactional on purpose: an upload can take seconds, and a transaction would hold
// one of the ~10 pooled DB connections all that time. Only the ProductService calls are transactions.
@Service
public class ProductImageService {

    private static final Logger log = LoggerFactory.getLogger(ProductImageService.class);

    private final ProductService productService;
    private final ImageStorage imageStorage;

    public ProductImageService(ProductService productService, ImageStorage imageStorage) {
        this.productService = productService;
        this.imageStorage = imageStorage;
    }

    public AdminProductResponse upload(Long productId, byte[] content) {
        ImageType type = ImageType.detect(content)
                .orElseThrow(() -> ApiException.badRequest("Only JPEG, PNG and WebP images are allowed."));
        productService.checkCanAddImage(productId); // fail before uploading, not after

        StoredImage stored = imageStorage.save(content, type);
        try {
            return productService.addImage(productId, stored);
        } catch (RuntimeException e) {
            // A DB rollback cannot undo an upload, so we undo it ourselves
            deleteFile(stored.storageId());
            throw e;
        }
    }

    public void delete(Long productId, Long imageId) {
        // Row first, file second: a leftover file is harmless, a row without a file is a broken image
        String storageId = productService.removeImage(productId, imageId);
        deleteFile(storageId);
    }

    private void deleteFile(String storageId) {
        try {
            imageStorage.delete(storageId);
        } catch (RuntimeException e) {
            log.warn("Could not delete image file {}", storageId, e);
        }
    }
}

package com.mystore.product;

import com.mystore.common.ApiException;
import com.mystore.common.PageResponse;
import com.mystore.common.ResourceNotFoundException;
import com.mystore.product.dto.AdminProductResponse;
import com.mystore.product.dto.ProductRequest;
import com.mystore.product.dto.ProductResponse;
import com.mystore.product.dto.SizeResponse;
import com.mystore.storage.StoredImage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private static final int MAX_IMAGES = 5;

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> listActiveProducts(String search, Audience audience, Pageable pageable) {
        Specification<Product> filter = ProductSpecs.active()
                .and(ProductSpecs.matches(search))
                .and(ProductSpecs.forAudience(audience));
        return PageResponse.from(productRepository.findAll(filter, pageable).map(ProductResponse::from));
    }

    // All sizes of this perfume, the requested one included. Products belong together when
    // brand, name and concentration are the same.
    @Transactional(readOnly = true)
    public List<SizeResponse> getSizes(Long id) {
        Product product = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " not found"));
        if (product.getSizeMl() == null) return List.of();
        return productRepository.findAllByActiveTrueAndBrandAndNameAndConcentrationOrderBySizeMl(
                        product.getBrand(), product.getName(), product.getConcentration())
                .stream().map(SizeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getActiveProduct(Long id) {
        Product product = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " not found"));
        return ProductResponse.from(product);
    }

    // ---- Admin: also sees hidden products ----

    @Transactional(readOnly = true)
    public PageResponse<AdminProductResponse> getAllForAdmin(String search, StockFilter stock, Pageable pageable) {
        Specification<Product> filter = ProductSpecs.matches(search).and(ProductSpecs.withStock(stock));
        return PageResponse.from(productRepository.findAll(filter, pageable).map(AdminProductResponse::from));
    }

    @Transactional(readOnly = true)
    public AdminProductResponse getForAdmin(Long id) {
        return AdminProductResponse.from(findProduct(id));
    }

    @Transactional
    public AdminProductResponse createProduct(ProductRequest request) {
        Product product = new Product(request);
        return AdminProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public AdminProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = findProduct(id);

        // @Version only protects changes inside one transaction. The admin's form was open much longer:
        // if a customer bought the item meanwhile, saving the old stock number would sell it twice.
        if (!product.getVersion().equals(request.version())) {
            throw ApiException.conflict("This product changed since you opened it. Reload the page and try again.");
        }

        product.update(request);

        // Dirty checking would save this without any call. We flush now because the new
        // updatedAt and version only exist after the UPDATE has run.
        productRepository.flush();
        return AdminProductResponse.from(product);
    }

    // We never delete the row: old orders point to it.
    @Transactional
    public void hideProduct(Long id) {
        findProduct(id).setActive(false);
    }

    @Transactional
    public void showProduct(Long id) {
        findProduct(id).setActive(true);
    }

    // ---- Images (the files themselves are handled by ProductImageService) ----

    @Transactional(readOnly = true)
    public void checkCanAddImage(Long productId) {
        checkImageLimit(findProduct(productId));
    }

    @Transactional
    public AdminProductResponse addImage(Long productId, StoredImage stored) {
        Product product = findProduct(productId);
        checkImageLimit(product);
        product.addImage(stored.url(), stored.storageId());
        productRepository.flush(); // runs the INSERT, so the new image has an id in the response
        return AdminProductResponse.from(product);
    }

    // Returns the storage id, so the caller can delete the file after this transaction has committed.
    @Transactional
    public String removeImage(Long productId, Long imageId) {
        Product product = findProduct(productId);
        ProductImage image = product.getImages().stream()
                .filter(i -> i.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Image " + imageId + " not found"));
        product.getImages().remove(image);
        return image.getStorageId();
    }

    private void checkImageLimit(Product product) {
        if (product.getImages().size() >= MAX_IMAGES) {
            throw ApiException.conflict("A product can have at most " + MAX_IMAGES + " images.");
        }
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " not found"));
    }
}

package com.mystore.storage;

import com.mystore.config.AppProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

@Configuration
public class StorageConfig implements WebMvcConfigurer {

    private final AppProperties properties;

    public StorageConfig(AppProperties properties) {
        this.properties = properties;
    }

    @Bean
    ImageStorage imageStorage() {
        return properties.cloudinaryUrl().isBlank()
                ? new LocalImageStorage(uploadFolder())
                : new CloudinaryImageStorage(properties.cloudinaryUrl());
    }

    // GET /api/uploads/abc.jpg -> file uploads/abc.jpg (only used by LocalImageStorage)
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/api/uploads/**")
                .addResourceLocations("file:" + uploadFolder().toString().replace('\\', '/') + "/");
    }

    private Path uploadFolder() {
        return Path.of(properties.uploadDir()).toAbsolutePath().normalize();
    }
}

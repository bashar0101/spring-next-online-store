package com.mystore.storage;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ImageTypeTest {

    @Test
    void detectsTheTypeFromTheFirstBytes() {
        assertThat(ImageType.detect(new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0})).contains(ImageType.JPEG);
        assertThat(ImageType.detect("RIFF0000WEBPVP8 ".getBytes())).contains(ImageType.WEBP);
        assertThat(ImageType.detect("GIF89a".getBytes())).isEmpty();
        assertThat(ImageType.detect("<svg onload=alert(1)>".getBytes())).isEmpty();
        assertThat(ImageType.detect(new byte[0])).isEmpty();
    }
}
